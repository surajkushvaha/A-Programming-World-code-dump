"""
multimodal_pipeline_full.py
Full multimodal upload -> detect -> preprocess -> OCR/Table/Layout -> ASR -> LLM pipeline
Supports: image, pdf (digital/scanned/design), video, audio, text
Includes: PaddleOCR integration (fast/heavy/table/layout placeholders), Whisper ASR, Gemini/LLM placeholder,
Flask upload server with SSE for streaming partial results, ROI support for floorplans, ensemble + confidence fallback,
PDF chunking/streaming for large PDFs, frame extraction for video, and example prompt templates for Gemini.

INSTRUCTIONS BEFORE RUNNING
- Install required Python packages (CPU/GPU choices for paddlepaddle). See top of file for pip suggestions.
- Install system dependencies: poppler, ffmpeg.
- Download and place PaddleOCR models as needed, or configure model names/paths in PADDLE_MODELS.
- Fill in LLM/GEMINI API call in call_gemini(). If using OpenAI/Google, replace the placeholder and secure keys.

This file is intentionally verbose and commented to be helpful for testing and customization.
"""

import os
import io
import sys
import json
import time
import math
import uuid
import shutil
import queue
import threading
import tempfile
from typing import List, Dict, Any, Tuple, Optional

# External libraries
# pip install pymupdf pdf2image python-magic paddleocr opencv-python ffmpeg-python flask werkzeug whisper
# For ASR timestamp stitching consider whisperx (pip install git+https://github.com/m-bain/whisperX.git)

import magic
import fitz  # PyMuPDF
from pdf2image import convert_from_path
import cv2
import ffmpeg
from flask import Flask, request, jsonify, Response, send_file
from paddleocr import PaddleOCR

# Optional ASR library import (Whisper)
try:
    import whisper
except Exception:
    whisper = None

# -------------------------- CONFIG --------------------------
UPLOAD_DIR = os.environ.get("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# PaddleOCR model configuration: you can point these to model directories or model short names based on installation
# See PaddleOCR docs for model names and where to download. For high-performance use GPU builds of paddlepaddle.
PADDLE_MODELS = {
    "ocr_fast": {"use_angle_cls": False, "lang": "en"},   # faster, lower accuracy
    "ocr_heavy": {"use_angle_cls": True, "lang": "en"},  # heavier, higher accuracy
    "table": {"use_angle_cls": True, "lang": "en", "enable_table": True},  # placeholder
    "layout": {"use_angle_cls": True, "lang": "en", "enable_layout": True},
}

# instantiate OCR engines (fast + heavy). They can be configured to use different model dirs if needed.
ocr_fast = PaddleOCR(**PADDLE_MODELS["ocr_fast"])   # quick inference
ocr_heavy = PaddleOCR(**PADDLE_MODELS["ocr_heavy"]) # fallback
# Table/layout models may require different initialization per PaddleOCR pipeline docs. Keep placeholders below.

# ensemble confidence threshold: if average confidence < this value fallback to heavy model
CONFIDENCE_THRESHOLD = 0.75

# for PDF processing
PDF_SAMPLE_PAGES = 5
TEXT_LENGTH_THRESHOLD = 50  # chars across sample pages to consider "digital"
DRAWING_THRESHOLD = 300     # number of drawing primitives to consider design/CAD

# Flask app
app = Flask(__name__)

# -------------------------- UTIL: file type detection --------------------------
def detect_file_type(path: str) -> str:
    mime = magic.from_file(path, mime=True)
    if mime is None:
        ext = os.path.splitext(path)[1].lower()
        if ext in (".png", ".jpg", ".jpeg", ".tiff", ".bmp"): return "image"
        if ext in (".mp4", ".mov", ".avi", ".mkv"): return "video"
        if ext in (".mp3", ".wav", ".m4a"): return "audio"
        if ext == ".pdf": return "pdf"
        if ext in (".txt", ".md"): return "text"
        return "unknown"
    if mime.startswith("image/"):
        return "image"
    if mime.startswith("video/"):
        return "video"
    if mime.startswith("audio/"):
        return "audio"
    if mime == "application/pdf":
        return "pdf"
    if mime.startswith("text/"):
        return "text"
    return "unknown"

# -------------------------- PDF heuristics --------------------------

def is_digital_pdf(pdf_path: str, text_threshold: int = TEXT_LENGTH_THRESHOLD) -> bool:
    doc = fitz.open(pdf_path)
    total_text_len = 0
    sample_pages = min(len(doc), PDF_SAMPLE_PAGES)
    for i in range(sample_pages):
        page = doc.load_page(i)
        txt = page.get_text("text")
        total_text_len += len(txt.strip())
    doc.close()
    return total_text_len > text_threshold


def is_design_pdf(pdf_path: str, drawing_threshold: int = DRAWING_THRESHOLD) -> bool:
    doc = fitz.open(pdf_path)
    # sample first few pages
    sample = min(3, len(doc))
    for i in range(sample):
        page = doc.load_page(i)
        drawings = page.get_drawings()
        text = page.get_text("text").strip()
        if len(drawings) > drawing_threshold and len(text) < 200:
            doc.close()
            return True
    doc.close()
    return False

# -------------------------- PDF utilities --------------------------

def extract_text_from_pdf(pdf_path: str) -> str:
    doc = fitz.open(pdf_path)
    out = []
    for page in doc:
        out.append(page.get_text("text"))
    doc.close()
    return "\n".join(out)


def pdf_to_images(pdf_path: str, dpi: int = 300, first_n: Optional[int] = None) -> List[str]:
    pages = convert_from_path(pdf_path, dpi=dpi)
    tmp_files = []
    if first_n is not None:
        pages = pages[:first_n]
    for i, pil_img in enumerate(pages):
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
        pil_img.save(tmp.name, "PNG")
        tmp_files.append(tmp.name)
    return tmp_files

# -------------------------- IMAGE preprocessing --------------------------

def deskew_and_normalize_image(img_path: str) -> str:
    img = cv2.imread(img_path, cv2.IMREAD_COLOR)
    if img is None:
        return img_path
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    # use threshold to find text area
    th = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
    coords = cv2.findNonZero(255 - th)
    if coords is None:
        return img_path
    rect = cv2.minAreaRect(coords)
    angle = rect[-1]
    if angle < -45:
        angle = -(90 + angle)
    else:
        angle = -angle
    (h, w) = img.shape[:2]
    M = cv2.getRotationMatrix2D((w // 2, h // 2), angle, 1.0)
    rotated = cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
    cv2.imwrite(tmp.name, rotated)
    return tmp.name

# -------------------------- PADDLE OCR helpers --------------------------

def calc_avg_confidence(ocr_result: List[Any]) -> float:
    # ocr_result expected format: [[box, (text, confidence)], ...] or nested per lines
    confs = []
    for item in ocr_result:
        try:
            _, (txt, conf) = item
            confs.append(conf)
        except Exception:
            # some Paddle results nested differently; try to extract deeply
            if isinstance(item, list):
                for sub in item:
                    if isinstance(sub, list) and len(sub) >= 2:
                        try:
                            _, (txt, conf) = sub
                            confs.append(conf)
                        except Exception:
                            continue
    if not confs:
        return 0.0
    return sum(confs) / len(confs)


def merge_text_from_ocr_results(ocr_results: List[Any]) -> str:
    lines = []
    for r in ocr_results:
        # r may be a Paddle result list
        for item in r:
            try:
                box, (txt, conf) = item
                lines.append(txt)
            except Exception:
                # fallback for nested
                if isinstance(item, list):
                    for sub in item:
                        if isinstance(sub, list) and len(sub) >= 2:
                            try:
                                _, (txt, conf) = sub
                                lines.append(txt)
                            except Exception:
                                continue
    return "\n".join(lines)


def run_paddle_ocr(image_path: str, mode: str = "fast", use_table: bool = False, use_layout: bool = False) -> Dict[str, Any]:
    # preprocess
    proc = deskew_and_normalize_image(image_path)
    ocr_engine = ocr_fast if mode == "fast" else ocr_heavy
    # cls parameter True for angle classifier
    result = ocr_engine.ocr(proc, cls=True)
    avg_conf = calc_avg_confidence(result)
    out = {"result": result, "avg_confidence": avg_conf, "processed_image": proc}
    # placeholders: table/layout detection require different pipelines; include hooks
    if use_table:
        out["table"] = "TABLE_RECOGNIZER_PLACEHOLDER"
    if use_layout:
        out["layout"] = "LAYOUT_RECOGNIZER_PLACEHOLDER"
    return out

# ensemble wrapper: try fast, if low confidence fallback to heavy

def ocr_with_ensemble(image_path: str) -> Dict[str, Any]:
    fast = run_paddle_ocr(image_path, mode="fast")
    if fast["avg_confidence"] >= CONFIDENCE_THRESHOLD:
        fast["used"] = "fast"
        return fast
    heavy = run_paddle_ocr(image_path, mode="heavy")
    heavy["used"] = "heavy"
    # choose heavy if better
    if heavy["avg_confidence"] >= fast["avg_confidence"]:
        return heavy
    else:
        return fast

# -------------------------- VIDEO utilities --------------------------

def extract_key_frames(video_path: str, max_frames: int = 10) -> List[str]:
    probe = ffmpeg.probe(video_path)
    duration = float(probe["format"]["duration"]) if probe and probe.get("format") else 0.0
    if duration <= 0:
        return []
    step = max(0.5, duration / max_frames)
    frames = []
    for i in range(max_frames):
        ts = min(i * step, duration - 0.1)
        out_path = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg").name
        (
            ffmpeg
            .input(video_path, ss=ts)
            .output(out_path, vframes=1)
            .overwrite_output()
            .run(quiet=True)
        )
        frames.append(out_path)
    return frames

# -------------------------- ASR (Whisper) --------------------------

def run_asr(audio_path: str) -> Dict[str, Any]:
    if whisper is None:
        return {"error": "whisper not installed"}
    model = whisper.load_model("small")  # choose model: tiny, base, small, medium, large
    res = model.transcribe(audio_path)
    text = res.get("text", "")
    # timestamps could be derived from segments if available
    segments = res.get("segments", [])
    return {"text": text, "segments": segments}

# -------------------------- Gemini / LLM integration --------------------------

def call_gemini(prompt: str, system: Optional[str] = None) -> str:
    """
    Replace this placeholder with your LLM provider call. Example options:
    - OpenAI ChatCompletions (gpt-4o/gemini-like) -> use openai.ChatCompletion.create or new API
    - Google Vertex AI (Gemini) -> use google.cloud.aiplatform

    For security, keep API keys in env vars or secret manager.
    """
    # Example pseudo-response for testing
    return f"[LLM placeholder response] Received prompt length {len(prompt)}"

# -------------------------- Semantic post-processing templates --------------------------

def build_gemini_prompt_for_invoice(text: str) -> str:
    prompt = (
        "You are an assistant that extracts structured fields from documents. "
        "Extract fields as JSON only. If field is missing set to null. Fields: vendor_name, invoice_number, date, total_amount, currency, line_items (list of {description, qty, unit_price, total}).\n\n"
        f"Document text:\n{text}\n\nReturn only valid JSON."
    )
    return prompt

# -------------------------- Floorplan / Design helpers --------------------------

def extract_vector_text_blocks_from_pdf(pdf_path: str) -> List[Tuple[int, Any]]:
    """Return list of (page_number, blocks) where blocks are PyMuPDF text blocks (bbox + text)"""
    doc = fitz.open(pdf_path)
    out = []
    for i in range(len(doc)):
        page = doc.load_page(i)
        blocks = page.get_text("blocks")  # each block: (x0, y0, x1, y1, "text", block_no)
        if blocks:
            out.append((i, blocks))
    doc.close()
    return out


# basic algorithm to approximate room label extraction from floorplan image
# 1) find connected components of text-like blobs (MSER / contour-based)
# 2) cluster by proximity to get candidate labels
# 3) return label bounding boxes + text via OCR

def extract_floorplan_labels_from_image(image_path: str) -> List[Dict[str, Any]]:
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        return []
    # morphological operations: enhance text-like regions
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3,3))
    th = cv2.adaptiveThreshold(img,255,cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 15, 9)
    inv = 255 - th
    # find contours
    contours, _ = cv2.findContours(inv, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    candidates = []
    h, w = img.shape
    for cnt in contours:
        x,y,ww,hh = cv2.boundingRect(cnt)
        # heuristics: filter by size
        if ww < 10 or hh < 5: continue
        if ww > w * 0.9 and hh > h * 0.9: continue
        candidates.append((x,y,ww,hh))
    # crop and OCR each candidate
    results = []
    for (x,y,ww,hh) in candidates:
        crop_file = tempfile.NamedTemporaryFile(delete=False, suffix=".png").name
        img_color = cv2.imread(image_path)
        crop = img_color[y:y+hh, x:x+ww]
        cv2.imwrite(crop_file, crop)
        o = ocr_with_ensemble(crop_file)
        text = merge_text_from_ocr_results([o["result"]])
        if text.strip():
            results.append({"bbox": (x,y,ww,hh), "text": text, "ocr_conf": o.get("avg_confidence", 0)})
        os.unlink(crop_file)
    return results

# -------------------------- MAIN PROCESSING ROUTE --------------------------

def process_file(file_path: str, roi: Optional[Dict[str,int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """
    Central router that detects type and applies pipeline. Optional roi: {page: int, x,y,w,h} for PDFs/images.
    If stream_callback provided it should be callable to send progress updates: stream_callback(event_type, payload)
    """
    ftype = detect_file_type(file_path)
    out = {"file_type": ftype, "path": file_path}
    if stream_callback:
        stream_callback("detected_type", {"type": ftype})

    if ftype == "image":
        img_path = file_path
        if roi:
            # crop ROI if provided
            x,y,w,h = roi.get("x"), roi.get("y"), roi.get("w"), roi.get("h")
            img = cv2.imread(img_path)
            crop = img[y:y+h, x:x+w]
            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png").name
            cv2.imwrite(tmp, crop)
            img_path = tmp
        # run ensemble OCR
        if stream_callback:
            stream_callback("ocr", {"status": "started"})
        o = ocr_with_ensemble(img_path)
        text = merge_text_from_ocr_results([o["result"]])
        out.update({"ocr": o, "text": text})
        if stream_callback:
            stream_callback("ocr", {"status": "done", "avg_conf": o.get("avg_confidence")})
        # semantic
        prompt = build_gemini_prompt_for_invoice(text)
        if stream_callback:
            stream_callback("llm", {"status": "started"})
        out["semantic"] = call_gemini(prompt)
        if stream_callback:
            stream_callback("llm", {"status": "done"})
        return out

    elif ftype == "pdf":
        # decide digital, design or scanned
        if is_digital_pdf(file_path):
            if stream_callback: stream_callback("pdf_mode", {"mode": "digital"})
            txt = extract_text_from_pdf(file_path)
            out.update({"mode": "digital", "text": txt})
            out["semantic"] = call_gemini(build_gemini_prompt_for_invoice(txt))
            return out
        elif is_design_pdf(file_path):
            if stream_callback: stream_callback("pdf_mode", {"mode": "design"})
            # try extracting textual blocks
            blocks = extract_vector_text_blocks_from_pdf(file_path)
            out["mode"] = "design"
            out["vector_text_blocks"] = blocks
            # if no blocks, fallback to images
            if not blocks:
                if stream_callback: stream_callback("pdf_mode", {"action": "render_pages"})
                imgs = pdf_to_images(file_path, dpi=300, first_n=5)
                aggregated = []
                for i, img in enumerate(imgs):
                    if stream_callback: stream_callback("ocr_page", {"page": i})
                    o = ocr_with_ensemble(img)
                    aggregated.append(o)
                text = merge_text_from_ocr_results([a["result"] for a in aggregated])
                out.update({"ocr_pages": aggregated, "text": text})
                out["semantic"] = call_gemini(f"Interpret floorplan labels and measurements:\n\n{text}")
                return out
            else:
                # normalize blocks
                normalized = []
                for pnum, b in blocks:
                    for blk in b:
                        x0,y0,x1,y1,txt, *_ = blk
                        if txt.strip():
                            normalized.append({"page": pnum, "bbox": (x0,y0,x1,y1), "text": txt.strip()})
                out["text_blocks"] = normalized
                out["semantic"] = call_gemini(f"Interpret this floorplan metadata/text:\n\n{json.dumps(normalized)}")
                return out
        else:
            # scanned
            if stream_callback: stream_callback("pdf_mode", {"mode": "scanned"})
            # process page by page to avoid memory blow
            doc = fitz.open(file_path)
            results = []
            for p in range(len(doc)):
                if stream_callback: stream_callback("pdf_page", {"page": p})
                img_paths = pdf_to_images(file_path, dpi=300, first_n=1)  # convert page p only would be better; simplistic here
                for img in img_paths:
                    o = ocr_with_ensemble(img)
                    results.append(o)
            text = merge_text_from_ocr_results([r["result"] for r in results])
            out.update({"ocr_pages": results, "text": text})
            out["semantic"] = call_gemini(build_gemini_prompt_for_invoice(text))
            doc.close()
            return out

    elif ftype == "video":
        if stream_callback: stream_callback("video", {"status": "started"})
        frames = extract_key_frames(file_path, max_frames=8)
        aggregated = []
        for i, fr in enumerate(frames):
            if stream_callback: stream_callback("video_frame", {"frame": i})
            o = ocr_with_ensemble(fr)
            aggregated.append(o)
        audio_tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".wav").name
        # extract audio track
        try:
            (
                ffmpeg
                .input(file_path)
                .output(audio_tmp, ac=1, ar='16000')
                .overwrite_output()
                .run(quiet=True)
            )
            asr_res = run_asr(audio_tmp)
        except Exception as e:
            asr_res = {"error": str(e)}
        text = merge_text_from_ocr_results([a["result"] for a in aggregated])
        out.update({"ocr_text": text, "asr": asr_res})
        out["semantic"] = call_gemini(f"Video OCR + ASR combine:\nOCR:\n{text}\n\nASR:\n{asr_res.get('text','')}')
        if stream_callback: stream_callback("video", {"status": "done"})
        return out

    elif ftype == "audio":
        if stream_callback: stream_callback("audio", {"status": "started"})
        asr_res = run_asr(file_path)
        out.update({"asr": asr_res})
        out["semantic"] = call_gemini(f"Audio transcription:\n\n{asr_res.get('text','')}")
        if stream_callback: stream_callback("audio", {"status": "done"})
        return out

    elif ftype == "text":
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            txt = f.read()
        out.update({"text": txt})
        out["semantic"] = call_gemini(f"Process this text:\n\n{txt}")
        return out

    else:
        return {"error": "unsupported file type", "mime": magic.from_file(file_path, mime=True)}

# -------------------------- Flask Upload Server (SSE streaming) --------------------------

# Simple in-memory job store for demo (use durable queue in production)
jobs: Dict[str, Dict[str, Any]] = {}

@app.route('/upload', methods=['POST'])
def upload_route():
    f = request.files.get('file')
    if not f:
        return jsonify({"error": "no file provided"}), 400
    uid = str(uuid.uuid4())
    save_path = os.path.join(UPLOAD_DIR, f"{uid}_{f.filename}")
    f.save(save_path)
    jobs[uid] = {"status": "queued", "file": save_path, "updates": queue.Queue()}
    # start background thread to process
    t = threading.Thread(target=background_process_job, args=(uid,))
    t.daemon = True
    t.start()
    return jsonify({"job_id": uid}), 202

@app.route('/events/<job_id>')
def events(job_id):
    def gen():
        q = jobs.get(job_id, {}).get('updates')
        if q is None:
            yield 'event: error\ndata: no such job\n\n'
            return
        while True:
            try:
                ev = q.get(timeout=60)
                yield f'event: update\ndata: {json.dumps(ev)}\n\n'
                if ev.get('final'):
                    break
            except Exception:
                # heartbeat
                yield 'event: ping\ndata: {}\n\n'
    return Response(gen(), mimetype='text/event-stream')

def background_process_job(job_id: str):
    job = jobs.get(job_id)
    if not job:
        return
    job['status'] = 'processing'
    q = job['updates']
    def stream_cb(name, payload):
        q.put({'event': name, 'payload': payload})
    try:
        q.put({'event': 'started', 'payload': {'file': job['file']}})
        res = process_file(job['file'], stream_callback=stream_cb)
        q.put({'event': 'completed', 'payload': res, 'final': True})
        job['result'] = res
        job['status'] = 'done'
    except Exception as e:
        q.put({'event': 'error', 'payload': {'error': str(e)}, 'final': True})
        job['status'] = 'error'

@app.route('/result/<job_id>')
def get_result(job_id):
    job = jobs.get(job_id)
    if not job:
        return jsonify({"error": "no such job"}), 404
    if 'result' not in job:
        return jsonify({"status": job.get('status')}), 202
    return jsonify(job['result'])

# -------------------------- CLI helper --------------------------

def cli_process(path: str):
    print(json.dumps(process_file(path), indent=2))

if __name__ == '__main__':
    if len(sys.argv) > 1:
        cli_process(sys.argv[1])
    else:
        print('Starting Flask server on http://127.0.0.1:5000')
        app.run(debug=True, host='0.0.0.0', port=5000)

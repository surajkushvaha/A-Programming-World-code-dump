# multimodal_pipeline.py
import os
import tempfile
import subprocess
import shutil
import json
from typing import List, Dict, Any
import magic
import fitz  # PyMuPDF
from pdf2image import convert_from_path
import cv2
import ffmpeg
from paddleocr import PaddleOCR, draw_ocr

# --- CONFIG / model choices (modify per your infra) ---
PADDLEOCR_BASE_ARGS = {
    "use_angle_cls": True,
    "lang": "en",
}

# For table/layout/structure you may use different pipelines per docs.
# See PaddleOCR pipeline usage and table recognition docs. :contentReference[oaicite:2]{index=2}

# Example: initialize generic OCR (PP-OCRv5 default for many cases)
ocr_default = PaddleOCR(**PADDLEOCR_BASE_ARGS)          # detection+recognition
# For table recognition you may initialize other pipelines or use the table API
# e.g., table_detector = PaddleTable([...])  # conceptual

# --- UTIL: file type detection ---
def detect_file_type(path: str) -> str:
    mime = magic.from_file(path, mime=True)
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

# --- PDF heuristics ---------------------------------------------------------
def is_digital_pdf(pdf_path: str, text_threshold: int = 50) -> bool:
    """Return True if PDF has extractable text content (digital); else scanned."""
    doc = fitz.open(pdf_path)
    total_text_len = 0
    page_count = len(doc)
    # sample up to first N pages to save time on huge PDFs
    sample_pages = min(page_count, 5)
    for i in range(sample_pages):
        page = doc.load_page(i)
        txt = page.get_text("text")
        total_text_len += len(txt.strip())
    doc.close()
    # threshold tweakable; 50 chars across first 5 pages means likely digital
    return total_text_len > text_threshold

def is_design_pdf(pdf_path: str, drawing_threshold: int = 300) -> bool:
    """Detect CAD/engineering-type PDF by counting vector drawing primitives per page."""
    doc = fitz.open(pdf_path)
    for i in range(min(3, len(doc))):  # sample first 3 pages
        page = doc.load_page(i)
        drawings = page.get_drawings()  # vector lines, shapes
        text = page.get_text("text").strip()
        if len(drawings) > drawing_threshold and len(text) < 200:
            doc.close()
            return True
    doc.close()
    return False

# --- PDF processing --------------------------------------------------------
def extract_text_from_pdf(pdf_path: str) -> str:
    doc = fitz.open(pdf_path)
    out = []
    for page in doc:
        out.append(page.get_text("text"))
    doc.close()
    return "\n".join(out)

def pdf_to_images(pdf_path: str, dpi: int = 300) -> List[str]:
    """Convert pages to images (returns list of file paths) — uses poppler via pdf2image."""
    pages = convert_from_path(pdf_path, dpi=dpi)
    tmp_files = []
    for i, pil_img in enumerate(pages):
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
        pil_img.save(tmp.name, "PNG")
        tmp_files.append(tmp.name)
    return tmp_files

# --- IMAGE preprocessing ---------------------------------------------------
def deskew_and_normalize_image(img_path: str) -> str:
    """Simple deskew: loads image, finds largest contours orientation, rotate if needed.
       Returns path to processed image (new temp file)."""
    img = cv2.imread(img_path, cv2.IMREAD_COLOR)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    # threshold and find contours
    th = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
    coords = cv2.findNonZero(255 - th)
    if coords is None:
        return img_path
    rect = cv2.minAreaRect(coords)
    angle = rect[-1]
    # correct angle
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

# --- PaddleOCR wrappers ----------------------------------------------------
def run_paddle_ocr_on_image(image_path: str, use_table: bool = False, use_layout: bool = False) -> Dict[str, Any]:
    """
    Run PaddleOCR on a single image.
    If use_table True -> run table recognition module and return table HTML/cells as well (conceptual).
    If use_layout True -> run layout parsing to detect blocks, then run OCR per block.
    """
    # Preprocess
    processed = deskew_and_normalize_image(image_path)
    # simple OCR
    result = ocr_default.ocr(processed, cls=True)
    # result format: list of [box, (text, confidence)]
    out = {"ocr_result": result}
    # Table or layout calls (refer to PaddleOCR table/layout pipelines; instantiate models accordingly)
    if use_table:
        # call table recognition pipeline here (placeholder)
        out["table"] = "table_pipeline_result_placeholder"
    if use_layout:
        out["layout"] = "layout_pipeline_result_placeholder"
    return out

def merge_text_from_ocr_results(ocr_results: List[Dict[str, Any]]) -> str:
    lines = []
    for r in ocr_results:
        for box, (txt, conf) in r:
            lines.append(txt)
    return "\n".join(lines)

# --- VIDEO processing ------------------------------------------------------
def extract_key_frames(video_path: str, max_frames: int = 10, sample_rate: float = 1.0) -> List[str]:
    """
    Extract up to max_frames key frames spaced evenly using ffmpeg.
    sample_rate not used here; we simply extract evenly spaced frames for simplicity.
    """
    # Get duration
    probe = ffmpeg.probe(video_path)
    duration = float(next((s for s in probe['format']['tags'].get('DURATION', [])), 0) or probe['format']['duration'])
    if duration == 0:
        duration = float(probe['format']['duration'])
    step = max(1.0, duration / max_frames)
    frames = []
    for i in range(max_frames):
        ts = min(i * step, duration - 0.5)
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

# --- AUDIO (ASR) -----------------------------------------------------------
def run_asr_on_audio(audio_path: str) -> str:
    # Placeholder: use Whisper or other ASR; keep simple with whisper
    # import whisper
    # model = whisper.load_model("small")
    # res = model.transcribe(audio_path)
    # return res["text"]
    return "ASR placeholder (implement with whisper or cloud ASR)"

# --- GEMINI / LLM integration ----------------------------------------------
def call_gemini(prompt: str) -> str:
    """
    Placeholder for calling Gemini / LLM.
    Replace with the actual API call (OpenAI/Google/etc.) and api key handling.
    """
    # Example conceptual:
    # response = client.chat.completions.create(model="gemini", messages=[{"role":"user","content":prompt}])
    # return response["choices"][0]["message"]["content"]
    return "GEMINI_RESPONSE_PLACEHOLDER"

# --- MAIN ROUTER -----------------------------------------------------------
def process_file(file_path: str) -> Dict[str, Any]:
    ftype = detect_file_type(file_path)
    out = {"file_type": ftype}

    if ftype == "image":
        ocr_res = run_paddle_ocr_on_image(file_path, use_layout=True)
        text = merge_text_from_ocr_results([ocr_res["ocr_result"]])
        out.update({"text": text, "raw_ocr": ocr_res})
        # semantic step
        out["semantic"] = call_gemini(f"Extract entities/fields from:\n\n{text}")
        return out

    elif ftype == "pdf":
        # digital vs scanned vs design
        if is_digital_pdf(file_path):
            pdf_text = extract_text_from_pdf(file_path)
            # if small text fallback threshold, optionally do OCR on pages missing content
            out.update({"text": pdf_text, "mode": "digital"})
            out["semantic"] = call_gemini(f"Extract structured info from:\n\n{pdf_text}")
            return out
        elif is_design_pdf(file_path):
            # treat as design: extract vector text blocks (if any) + optionally render pages to images for visual OCR
            doc = fitz.open(file_path)
            all_blocks = []
            for p in doc:
                blocks = p.get_text("blocks")  # returns boxes and text
                if blocks:
                    all_blocks.extend(blocks)
            doc.close()
            # If no textual blocks, fallback to page images + OCR (but warn user)
            if not all_blocks:
                imgs = pdf_to_images(file_path, dpi=300)
                ocr_results = [run_paddle_ocr_on_image(i) for i in imgs]
                text = merge_text_from_ocr_results([r["ocr_result"] for r in ocr_results])
                out.update({"text": text, "mode": "design_fallback_to_ocr"})
            else:
                # normalize blocks -> text
                text = "\n".join([b[4] for b in all_blocks if len(b) > 4 and b[4].strip()])
                out.update({"text_blocks": all_blocks, "text": text, "mode": "design_vector_text"})
            out["semantic"] = call_gemini(f"Interpret this floorplan metadata/text:\n\n{text}")
            return out
        else:
            # scanned
            imgs = pdf_to_images(file_path, dpi=300)
            ocr_results = [run_paddle_ocr_on_image(i, use_table=True, use_layout=True) for i in imgs]
            text = merge_text_from_ocr_results([r["ocr_result"] for r in ocr_results])
            out.update({"text": text, "raw_ocr": ocr_results, "mode": "scanned"})
            out["semantic"] = call_gemini(f"Extract fields from scanned doc:\n\n{text}")
            return out

    elif ftype == "video":
        frames = extract_key_frames(file_path, max_frames=8)
        ocr_results = [run_paddle_ocr_on_image(f) for f in frames]
        text = merge_text_from_ocr_results([r["ocr_result"] for r in ocr_results])
        audio_text = run_asr_on_audio(file_path)  # assumes ffmpeg extracted audio or pass filename
        out.update({"ocr_text": text, "asr_text": audio_text})
        out["semantic"] = call_gemini(f"Video extracted text:\n\nOCR:{text}\n\nASR:{audio_text}")
        return out

    elif ftype == "audio":
        txt = run_asr_on_audio(file_path)
        out.update({"asr_text": txt})
        out["semantic"] = call_gemini(f"Audio transcript:\n\n{txt}")
        return out

    elif ftype == "text":
        txt = open(file_path, "r", encoding="utf-8").read()
        out.update({"text": txt})
        out["semantic"] = call_gemini(f"Process this text:\n\n{txt}")
        return out

    else:
        return {"error": "unsupported file type", "mime": magic.from_file(file_path, mime=True)}

# example usage
if __name__ == "__main__":
    import sys
    fp = sys.argv[1]
    print(json.dumps(process_file(fp), indent=2))

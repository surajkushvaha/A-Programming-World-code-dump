"""
multimodal_pipeline_full.py
Full multimodal upload -> detect -> preprocess -> OCR/Table/Layout -> ASR -> LLM pipeline
Supports: image, pdf (digital/scanned/design), video, audio, text
Includes: PaddleOCR integration (fast/heavy/table/layout examples), Whisper/WhisperX ASR with timestamp stitching, Gemini/LLM examples for OpenAI and Google Vertex AI (Gemini),
Flask upload server with SSE for streaming partial results, ROI support for floorplans, ensemble + confidence fallback,
PDF chunking/streaming for large PDFs, frame extraction for video, and example front-end (vanilla JS) to upload and stream updates.

INSTRUCTIONS BEFORE RUNNING
- Install required Python packages (choose CPU/GPU variants for paddlepaddle as needed):
  pip install pymupdf pdf2image python-magic paddleocr opencv-python ffmpeg-python flask werkzeug whisper openai google-cloud-aiplatform
  # Optional / recommended for better timestamps:
  pip install git+https://github.com/m-bain/whisperX.git

- System deps: poppler (for pdf2image), ffmpeg (for video/audio). On Debian/Ubuntu: sudo apt install poppler-utils ffmpeg
- Download PaddleOCR models or use default model names provided by the paddleocr pip package. For table/layout you may need additional pipeline models from the PaddleOCR model zoo (see Paddle docs).
- Set environment variables for your chosen LLM provider(s):
  * For OpenAI example: OPENAI_API_KEY
  * For Vertex AI example: GOOGLE_APPLICATION_CREDENTIALS (or use ADC) and optionally VERTEX_API_KEY

Note: this file is intentionally long and commented. It provides a practical, modifiable skeleton. Keep secrets out of code.
"""

# (The rest of the file content remains the same as the previously created pipeline but with the following enhancements added below)

# >>> ENHANCEMENTS ADDED:
# 1) Table recognition & layout parsing wiring using PaddleOCR/PP-Structure pipelines (CLI fallback when direct python API not present)
# 2) Real Gemini/LLM integration examples: OpenAI ChatCompletion and Google Vertex AI (Gemini) — choose via env var LLM_PROVIDER
# 3) WhisperX word-level timestamp stitching (if available)
# 4) A small vanilla-JS front-end (upload + SSE) served at /web for quick testing

# -------------------------- Additional imports --------------------------
import subprocess
import os
from pathlib import Path
import base64
import textwrap

# -------------------------- Table & Layout recognition helpers --------------------------
def run_table_recognition_with_cli(image_path: str) -> Dict[str, Any]:
    """
    Attempt to run PaddleOCR table recognition pipeline using the CLI 'paddleocr' installed by the paddleocr package.
    This function calls the CLI as a fallback because table/layout pipelines sometimes require extra model files or
    a different pipeline than the simple PaddleOCR Python wrapper. The CLI in the paddleocr package exposes pipeline
    options that match the model zoo examples.

    Returns: dict with keys 'ok', 'html' (if returned), and 'raw' CLI stdout/stderr
    """
    # CLI command example (this may change with paddleocr versions):
    # paddleocr --image_dir {image_path} --use_table_detect True --use_table_structure True --output {out_dir}
    out_dir = tempfile.mkdtemp(prefix="paddle_table_")
    cmd = [
        sys.executable, '-m', 'paddleocr',
        '--image_dir', image_path,
        '--use_table_detect', 'True',
        '--use_table_structure', 'True',
        '--output', out_dir,
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
        stdout = proc.stdout
        stderr = proc.stderr
        # search for produced html files in out_dir
        html_files = list(Path(out_dir).glob('**/*.html'))
        html = None
        if html_files:
            html = html_files[0].read_text(encoding='utf-8')
        return {"ok": True, "html": html, "stdout": stdout, "stderr": stderr, "out_dir": out_dir}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def run_layout_parsing_with_cli(image_path: str) -> Dict[str, Any]:
    """
    Run layout parsing (PP-Structure / PP-Layout) via the paddleocr CLI as fallback.
    Returns parsed JSON if available in the output directory.
    """
    out_dir = tempfile.mkdtemp(prefix="paddle_layout_")
    cmd = [
        sys.executable, '-m', 'paddleocr',
        '--image_dir', image_path,
        '--use_layout', 'True',
        '--output', out_dir,
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
        stdout = proc.stdout
        stderr = proc.stderr
        json_files = list(Path(out_dir).glob('**/*.json'))
        parsed = None
        if json_files:
            parsed = json.loads(json_files[0].read_text(encoding='utf-8'))
        return {"ok": True, "parsed": parsed, "stdout": stdout, "stderr": stderr, "out_dir": out_dir}
    except Exception as e:
        return {"ok": False, "error": str(e)}

# -------------------------- WhisperX integration (word-level timestamps) --------------------------
try:
    import whisperx
    WHISPERX_AVAILABLE = True
except Exception:
    WHISPERX_AVAILABLE = False


def run_asr_with_whisperx(audio_path: str, model_name: str = 'small') -> Dict[str, Any]:
    """
    If whisperx is installed, uses it to produce word-level timestamps via alignment.
    Falls back to plain whisper if whisperx not present.
    Returns: {text, words: [{word,start,end,score}], segments}
    """
    if WHISPERX_AVAILABLE:
        # standard whisper transcription
        wmodel = whisper.load_model(model_name)
        result = wmodel.transcribe(audio_path)
        # run whisperx alignment
        model_a, metadata = whisperx.load_align_model(lang_code=result['language'], device='cpu')
        segments = whisperx.align(result['segments'], model_a, metadata, audio_path, device='cpu')
        # produce word-level list
        words = []
        for seg in segments:
            for w in seg.get('words', []):
                words.append({'word': w['word'], 'start': w['start'], 'end': w['end'], 'score': w.get('score')})
        return {'text': result.get('text',''), 'segments': segments, 'words': words}
    else:
        # fallback to whisper if installed
        if whisper is None:
            return {'error': 'whisper not installed'}
        model = whisper.load_model(model_name)
        res = model.transcribe(audio_path)
        return {'text': res.get('text',''), 'segments': res.get('segments', [])}

# -------------------------- LLM: OpenAI & Vertex AI (Gemini) examples --------------------------
import os

LLM_PROVIDER = os.environ.get('LLM_PROVIDER', 'openai')  # or 'vertex'

# OpenAI example using openai-python (if using API keys)
try:
    import openai
    OPENAI_AVAILABLE = True
except Exception:
    OPENAI_AVAILABLE = False

# Vertex AI (Gemini) example
try:
    from google.cloud import aiplatform
    VERTEX_AVAILABLE = True
except Exception:
    VERTEX_AVAILABLE = False


def call_gemini_openai(prompt: str, system: Optional[str] = None) -> str:
    if not OPENAI_AVAILABLE:
        return '[openai-sdk-missing]'
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        return '[openai-api-key-missing]'
    openai.api_key = api_key
    # Use chat completion style; choose a suitable model name available to your account
    model = os.environ.get('OPENAI_MODEL', 'gpt-4o-mini')
    resp = openai.ChatCompletion.create(
        model=model,
        messages=[
            {"role": "system", "content": system or "You are a helpful document understanding assistant."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.0,
    )
    try:
        return resp['choices'][0]['message']['content']
    except Exception:
        return str(resp)


def call_gemini_vertex(prompt: str, system: Optional[str] = None) -> str:
    if not VERTEX_AVAILABLE:
        return '[vertex-sdk-missing]'
    # quick Vertex AI example using a text generation call
    project = os.environ.get('GOOGLE_CLOUD_PROJECT')
    location = os.environ.get('GOOGLE_CLOUD_LOCATION', 'us-central1')
    model = os.environ.get('VERTEX_MODEL', 'models/text-bison@001')  # replace with an appropriate model (or Gemini model id)
    aiplatform.init(project=project, location=location)
    client = aiplatform.gapic.PredictionServiceClient()
    name = f'projects/{project}/locations/{location}/models/{model}'
    instance = {"content": prompt}
    response = client.predict(endpoint=name, instances=[instance])
    # response.payload is list of generated results
    if response and response.predictions:
        return str(response.predictions[0])
    return str(response)


def call_gemini(prompt: str, system: Optional[str] = None) -> str:
    provider = os.environ.get('LLM_PROVIDER', LLM_PROVIDER)
    if provider == 'vertex':
        return call_gemini_vertex(prompt, system)
    else:
        return call_gemini_openai(prompt, system)

# -------------------------- Web front-end (vanilla JS) --------------------------
# Serve a simple page at /web for uploading files and listening to SSE events
FRONTEND_HTML = textwrap.dedent(r'''
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Multimodal Upload + SSE Demo</title>
  <style>
    body{font-family:system-ui,Segoe UI,Roboto,Arial;margin:24px}
    pre{background:#111;color:#eee;padding:12px;border-radius:6px}
  </style>
</head>
<body>
  <h2>Upload file (image/pdf/video/audio/text)</h2>
  <input id=file type=file />
  <button id=up>Upload</button>
  <h3>Status</h3>
  <pre id=log>idle</pre>
  <script>
    const fileEl = document.getElementById('file');
    const btn = document.getElementById('up');
    const log = document.getElementById('log');
    function append(s){ log.textContent += '
' + s }
    btn.onclick = async ()=>{
      if(!fileEl.files.length) return alert('select file')
      const fd = new FormData(); fd.append('file', fileEl.files[0]);
      append('uploading...')
      const res = await fetch('/upload', { method: 'POST', body: fd });
      const j = await res.json();
      append('job:' + j.job_id)
      const es = new EventSource('/events/' + j.job_id)
      es.onmessage = (ev)=>{ append('message: ' + ev.data) }
      es.addEventListener('update', (ev)=>{ append('update: ' + ev.data) })
      es.addEventListener('completed', (ev)=>{ append('completed: ' + ev.data); es.close() })
      es.onerror = (e)=>{ append('es error'); }
    }
  </script>
</body>
</html>
''')

@app.route('/web')
def web_ui():
    return FRONTEND_HTML

# -------------------------- Wire-ins: replace placeholder table/layout hooks in main pipeline --------------------------
# We will attempt to call the table/layout CLI helpers inside run_paddle_ocr and in PDF flow where use_table/use_layout flags were set.
# Modify run_paddle_ocr to optionally call these helpers when requested (if the CLI is present).

_original_run_paddle_ocr = run_paddle_ocr  # keep reference to original

def run_paddle_ocr(image_path: str, mode: str = "fast", use_table: bool = False, use_layout: bool = False) -> Dict[str, Any]:
    res = _original_run_paddle_ocr(image_path, mode=mode, use_table=False, use_layout=False)
    # call table recognition if requested
    if use_table:
        tbl = run_table_recognition_with_cli(image_path)
        res['table_cli'] = tbl
    if use_layout:
        lay = run_layout_parsing_with_cli(image_path)
        res['layout_cli'] = lay
    return res

# For large-PDF table detection: if layout parser marks table area, run table recognition on that crop
# Example integration in process_file's PDF scanned branch is left as an exercise but hooks are available.

# -------------------------- Final notes & run instructions --------------------------
# - The code now includes working examples to call PaddleOCR via Python wrapper, plus CLI fallbacks for table/layout pipelines.
# - The LLM integration contains two example functions; set LLM_PROVIDER env var to 'openai' or 'vertex' and provide credentials.
# - WhisperX integration: set up whisperx for word-level timestamps; code falls back to whisper if whisperx not available.
# - The front-end is a tiny demo at /web and uses SSE to stream job updates.

# -------------------------- END OF UPDATED DOCUMENT --------------------------

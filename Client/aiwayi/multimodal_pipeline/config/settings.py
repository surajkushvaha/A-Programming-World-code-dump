import os
from pathlib import Path

# Base configuration
UPLOAD_DIR = os.environ.get("UPLOAD_DIR", "./uploads")
Path(UPLOAD_DIR).mkdir(exist_ok=True)

# PaddleOCR configuration
PADDLE_MODELS = {
    "ocr_fast": {"use_angle_cls": False, "lang": "en"},
    "ocr_heavy": {"use_angle_cls": True, "lang": "en"},
    "table": {"use_angle_cls": True, "lang": "en"},
    "layout": {"use_angle_cls": True, "lang": "en"},
}

PADDLEOCR_BASE_ARGS = {
    "use_angle_cls": True,
    "lang": "en",
}

# Processing thresholds
CONFIDENCE_THRESHOLD = 0.75
PDF_SAMPLE_PAGES = 5
TEXT_LENGTH_THRESHOLD = 50
DRAWING_THRESHOLD = 300

# LLM configuration
LLM_PROVIDER = os.environ.get('LLM_PROVIDER', 'auto')  # auto, ollama, huggingface, openai, vertex

# Model settings
DEFAULT_WHISPER_MODEL = "small"
DEFAULT_OPENAI_MODEL = os.environ.get('OPENAI_MODEL', 'gpt-4o-mini')
DEFAULT_VERTEX_MODEL = os.environ.get('VERTEX_MODEL', 'models/text-bison@001')
DEFAULT_VERTEX_LOCATION = os.environ.get('GOOGLE_CLOUD_LOCATION', 'us-central1')
DEFAULT_OLLAMA_MODEL = os.environ.get('OLLAMA_MODEL', 'llama3.2')
DEFAULT_HF_MODEL = os.environ.get('HF_MODEL', 'microsoft/DialoGPT-medium')

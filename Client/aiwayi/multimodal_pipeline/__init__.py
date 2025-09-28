"""
Multimodal Pipeline Package
A comprehensive pipeline for processing images, PDFs, videos, audio, and text files
with OCR, ASR, and LLM integration.
"""

__version__ = "1.0.0"
__author__ = "Multimodal Pipeline Team"

from .core.processor import process_file
from .server.flask_app import create_app

__all__ = ['process_file', 'create_app']

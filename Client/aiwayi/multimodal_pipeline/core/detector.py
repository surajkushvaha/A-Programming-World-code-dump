import magic
import os

def detect_file_type(path: str) -> str:
    """Detect file type using magic library and file extension fallback"""
    try:
        mime = magic.from_file(path, mime=True)
        if mime is None:
            return _detect_by_extension(path)
        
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
    except Exception:
        return _detect_by_extension(path)

def _detect_by_extension(path: str) -> str:
    """Fallback detection using file extension"""
    ext = os.path.splitext(path)[1].lower()
    if ext in (".png", ".jpg", ".jpeg", ".tiff", ".bmp"): 
        return "image"
    if ext in (".mp4", ".mov", ".avi", ".mkv"): 
        return "video"
    if ext in (".mp3", ".wav", ".m4a"): 
        return "audio"
    if ext == ".pdf": 
        return "pdf"
    if ext in (".txt", ".md"): 
        return "text"
    return "unknown"

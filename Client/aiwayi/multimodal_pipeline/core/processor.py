from typing import Dict, Any, Optional
import magic

from ..core.detector import detect_file_type
from ..handlers.image_handler import process_image
from ..handlers.pdf_handler import process_pdf
from ..handlers.video_handler import process_video
from ..handlers.audio_handler import process_audio
from ..handlers.text_handler import process_text

def process_file(file_path: str, roi: Optional[Dict[str, int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """
    Central router that detects file type and applies appropriate processing pipeline.
    
    Args:
        file_path: Path to the file to process
        roi: Optional region of interest for images/PDFs {page: int, x, y, w, h}
        stream_callback: Optional callback for progress updates
    
    Returns:
        Dict containing processing results
    """
    ftype = detect_file_type(file_path)
    result = {"file_type": ftype, "path": file_path}
    
    if stream_callback:
        stream_callback("detected_type", {"type": ftype})
    
    try:
        if ftype == "image":
            processing_result = process_image(file_path, roi, stream_callback)
        elif ftype == "pdf":
            processing_result = process_pdf(file_path, roi, stream_callback)
        elif ftype == "video":
            processing_result = process_video(file_path, roi, stream_callback)
        elif ftype == "audio":
            processing_result = process_audio(file_path, roi, stream_callback)
        elif ftype == "text":
            processing_result = process_text(file_path, roi, stream_callback)
        else:
            mime_type = magic.from_file(file_path, mime=True) if file_path else "unknown"
            processing_result = {
                "error": "unsupported file type", 
                "mime": mime_type
            }
        
        result.update(processing_result)
        
    except Exception as e:
        result["error"] = f"Processing failed: {str(e)}"
    
    return result

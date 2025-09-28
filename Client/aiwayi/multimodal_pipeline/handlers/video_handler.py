from typing import Dict, Any, Optional
import tempfile

from ..utils.video_utils import extract_key_frames, extract_audio_from_video
from ..services.ocr_service import ocr_with_ensemble, merge_text_from_ocr_results
from ..services.asr_service import run_asr_with_whisperx
from ..services.llm_service import call_gemini

def process_video(file_path: str, roi: Optional[Dict[str, int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process video file with frame OCR and audio ASR"""
    
    if stream_callback: 
        stream_callback("video", {"status": "started"})
    
    # Extract key frames
    frames = extract_key_frames(file_path, max_frames=8)
    aggregated = []
    
    for i, frame in enumerate(frames):
        if stream_callback: 
            stream_callback("video_frame", {"frame": i})
        ocr_result = ocr_with_ensemble(frame)
        aggregated.append(ocr_result)
    
    # Extract and process audio
    try:
        audio_path = extract_audio_from_video(file_path)
        asr_result = run_asr_with_whisperx(audio_path)
    except Exception as e:
        asr_result = {"error": str(e)}
    
    # Combine results
    ocr_text = merge_text_from_ocr_results([a["result"] for a in aggregated])
    asr_text = asr_result.get('text', '')
    
    semantic_result = call_gemini(
        f"Video OCR + ASR combine:\nOCR:\n{ocr_text}\n\nASR:\n{asr_text}"
    )
    
    if stream_callback: 
        stream_callback("video", {"status": "done"})
    
    return {
        "ocr_text": ocr_text,
        "asr": asr_result,
        "semantic": semantic_result
    }

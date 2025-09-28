from typing import Dict, Any, Optional

from ..services.asr_service import run_asr_with_whisperx
from ..services.llm_service import call_gemini

def process_audio(file_path: str, roi: Optional[Dict[str, int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process audio file with ASR"""
    
    if stream_callback: 
        stream_callback("audio", {"status": "started"})
    
    asr_result = run_asr_with_whisperx(file_path)
    asr_text = asr_result.get('text', '')
    
    semantic_result = call_gemini(f"Audio transcription:\n\n{asr_text}")
    
    if stream_callback: 
        stream_callback("audio", {"status": "done"})
    
    return {
        "asr": asr_result,
        "semantic": semantic_result
    }

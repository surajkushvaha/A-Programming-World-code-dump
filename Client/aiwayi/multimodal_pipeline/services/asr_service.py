import os
from typing import Dict, Any, Optional
from ..config.settings import DEFAULT_WHISPER_MODEL

# Whisper imports
try:
    import whisper
    WHISPER_AVAILABLE = True
except Exception:
    whisper = None
    WHISPER_AVAILABLE = False

# WhisperX imports
try:
    import whisperx
    WHISPERX_AVAILABLE = True
except Exception:
    WHISPERX_AVAILABLE = False

def run_asr(audio_path: str, model_name: str = DEFAULT_WHISPER_MODEL) -> Dict[str, Any]:
    """Run ASR using Whisper"""
    if not WHISPER_AVAILABLE:
        return {"error": "whisper not installed"}
    
    model = whisper.load_model(model_name)
    res = model.transcribe(audio_path)
    text = res.get("text", "")
    segments = res.get("segments", [])
    
    return {"text": text, "segments": segments}

def run_asr_with_whisperx(audio_path: str, model_name: str = DEFAULT_WHISPER_MODEL) -> Dict[str, Any]:
    """
    Run ASR with WhisperX for word-level timestamps
    Falls back to regular Whisper if WhisperX not available
    """
    if WHISPERX_AVAILABLE:
        # Standard whisper transcription
        if not WHISPER_AVAILABLE:
            return {"error": "whisper not installed"}
        
        wmodel = whisper.load_model(model_name)
        result = wmodel.transcribe(audio_path)
        
        # Run WhisperX alignment
        model_a, metadata = whisperx.load_align_model(
            lang_code=result['language'], 
            device='cpu'
        )
        segments = whisperx.align(
            result['segments'], 
            model_a, 
            metadata, 
            audio_path, 
            device='cpu'
        )
        
        # Produce word-level list
        words = []
        for seg in segments:
            for w in seg.get('words', []):
                words.append({
                    'word': w['word'], 
                    'start': w['start'], 
                    'end': w['end'], 
                    'score': w.get('score')
                })
        
        return {
            'text': result.get('text', ''), 
            'segments': segments, 
            'words': words
        }
    else:
        # Fallback to regular whisper
        return run_asr(audio_path, model_name)

def run_asr_on_audio(audio_path: str) -> str:
    """Legacy function from main.py - simple text return"""
    result = run_asr(audio_path)
    return result.get("text", "ASR placeholder (implement with whisper or cloud ASR)")

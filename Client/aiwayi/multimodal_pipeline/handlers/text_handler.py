from typing import Dict, Any, Optional

from ..services.llm_service import call_gemini

def process_text(file_path: str, roi: Optional[Dict[str, int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process text file"""
    
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            txt = f.read()
    except Exception as e:
        return {"error": f"Failed to read text file: {str(e)}"}
    
    semantic_result = call_gemini(f"Process this text:\n\n{txt}")
    
    return {
        "text": txt,
        "semantic": semantic_result
    }

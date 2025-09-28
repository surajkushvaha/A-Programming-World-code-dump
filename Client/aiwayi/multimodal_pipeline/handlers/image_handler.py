from typing import Dict, Any, Optional
import cv2
import tempfile

from ..services.ocr_service import ocr_with_ensemble, merge_text_from_ocr_results
from ..services.llm_service import call_gemini, build_gemini_prompt_for_invoice
from ..core.preprocessor import crop_roi_from_image
from ..utils.image_utils import extract_floorplan_labels_from_image

def process_image(file_path: str, roi: Optional[Dict[str, int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process image file with OCR and semantic analysis"""
    img_path = file_path
    
    # Handle ROI cropping
    if roi:
        img_path = crop_roi_from_image(img_path, roi)
    
    # Run ensemble OCR
    if stream_callback:
        stream_callback("ocr", {"status": "started"})
    
    ocr_result = ocr_with_ensemble(img_path)
    text = merge_text_from_ocr_results([ocr_result["result"]])
    
    if stream_callback:
        stream_callback("ocr", {"status": "done", "avg_conf": ocr_result.get("avg_confidence")})
    
    # Semantic processing
    prompt = build_gemini_prompt_for_invoice(text)
    
    if stream_callback:
        stream_callback("llm", {"status": "started"})
    
    semantic_result = call_gemini(prompt)
    
    if stream_callback:
        stream_callback("llm", {"status": "done"})
    
    return {
        "ocr": ocr_result,
        "text": text,
        "semantic": semantic_result
    }

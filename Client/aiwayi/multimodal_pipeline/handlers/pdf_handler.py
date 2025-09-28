from typing import Dict, Any, Optional
import json

from ..utils.pdf_utils import (
    is_digital_pdf, 
    is_design_pdf, 
    extract_text_from_pdf, 
    pdf_to_images,
    extract_vector_text_blocks_from_pdf
)
from ..services.ocr_service import ocr_with_ensemble, merge_text_from_ocr_results
from ..services.llm_service import call_gemini, build_gemini_prompt_for_invoice

def process_pdf(file_path: str, roi: Optional[Dict[str, int]] = None, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process PDF file based on type (digital/design/scanned)"""
    
    # Determine PDF type
    if is_digital_pdf(file_path):
        return _process_digital_pdf(file_path, stream_callback)
    elif is_design_pdf(file_path):
        return _process_design_pdf(file_path, stream_callback)
    else:
        return _process_scanned_pdf(file_path, stream_callback)

def _process_digital_pdf(file_path: str, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process digital PDF with extractable text"""
    if stream_callback: 
        stream_callback("pdf_mode", {"mode": "digital"})
    
    txt = extract_text_from_pdf(file_path)
    semantic_result = call_gemini(build_gemini_prompt_for_invoice(txt))
    
    return {
        "mode": "digital",
        "text": txt,
        "semantic": semantic_result
    }

def _process_design_pdf(file_path: str, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process design/CAD PDF"""
    if stream_callback: 
        stream_callback("pdf_mode", {"mode": "design"})
    
    # Try extracting textual blocks
    blocks = extract_vector_text_blocks_from_pdf(file_path)
    
    if not blocks:
        # Fallback to OCR on rendered pages
        if stream_callback: 
            stream_callback("pdf_mode", {"action": "render_pages"})
        
        imgs = pdf_to_images(file_path, dpi=300, first_n=5)
        aggregated = []
        
        for i, img in enumerate(imgs):
            if stream_callback: 
                stream_callback("ocr_page", {"page": i})
            ocr_result = ocr_with_ensemble(img)
            aggregated.append(ocr_result)
        
        text = merge_text_from_ocr_results([a["result"] for a in aggregated])
        semantic_result = call_gemini(f"Interpret floorplan labels and measurements:\n\n{text}")
        
        return {
            "mode": "design_fallback_to_ocr",
            "ocr_pages": aggregated,
            "text": text,
            "semantic": semantic_result
        }
    else:
        # Process vector text blocks
        normalized = []
        for pnum, b in blocks:
            for blk in b:
                x0, y0, x1, y1, txt, *_ = blk
                if txt.strip():
                    normalized.append({
                        "page": pnum, 
                        "bbox": (x0, y0, x1, y1), 
                        "text": txt.strip()
                    })
        
        semantic_result = call_gemini(f"Interpret this floorplan metadata/text:\n\n{json.dumps(normalized)}")
        
        return {
            "mode": "design_vector_text",
            "vector_text_blocks": blocks,
            "text_blocks": normalized,
            "semantic": semantic_result
        }

def _process_scanned_pdf(file_path: str, stream_callback: Optional[Any] = None) -> Dict[str, Any]:
    """Process scanned PDF with OCR"""
    if stream_callback: 
        stream_callback("pdf_mode", {"mode": "scanned"})
    
    imgs = pdf_to_images(file_path, dpi=300)
    results = []
    
    for i, img in enumerate(imgs):
        if stream_callback: 
            stream_callback("pdf_page", {"page": i})
        ocr_result = ocr_with_ensemble(img)
        results.append(ocr_result)
    
    text = merge_text_from_ocr_results([r["result"] for r in results])
    semantic_result = call_gemini(build_gemini_prompt_for_invoice(text))
    
    return {
        "mode": "scanned",
        "ocr_pages": results,
        "text": text,
        "semantic": semantic_result
    }

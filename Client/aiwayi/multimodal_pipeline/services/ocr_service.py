from paddleocr import PaddleOCR
from typing import List, Dict, Any
import tempfile
import subprocess
import sys
import json
from pathlib import Path

from ..config.settings import PADDLE_MODELS, CONFIDENCE_THRESHOLD
from ..core.preprocessor import deskew_and_normalize_image

# Initialize OCR engines with error handling
try:
    ocr_fast = PaddleOCR(**PADDLE_MODELS["ocr_fast"])
    ocr_heavy = PaddleOCR(**PADDLE_MODELS["ocr_heavy"])
except Exception as e:
    print(f"Warning: PaddleOCR initialization failed: {e}")
    # Fallback initialization
    try:
        ocr_fast = PaddleOCR(use_angle_cls=False, lang="en")
        ocr_heavy = PaddleOCR(use_angle_cls=True, lang="en")
    except Exception as e2:
        print(f"Error: Could not initialize PaddleOCR: {e2}")
        ocr_fast = None
        ocr_heavy = None

def calc_avg_confidence(ocr_result: List[Any]) -> float:
    """Calculate average confidence from OCR results"""
    if not ocr_result:
        return 0.0
    
    confs = []
    
    try:
        # Handle different PaddleOCR result formats
        for page_result in ocr_result:
            if page_result is None:
                continue
            
            # New PaddleOCR format with rec_scores field
            if isinstance(page_result, dict) and 'rec_scores' in page_result:
                scores = page_result['rec_scores']
                if isinstance(scores, list):
                    for score in scores:
                        if isinstance(score, (int, float)) and score > 0:
                            confs.append(float(score))
                continue
                
            # Handle old format
            if isinstance(page_result, list):
                for item in page_result:
                    if item is None:
                        continue
                        
                    try:
                        # Standard format: [bbox, (text, confidence)]
                        if len(item) >= 2 and isinstance(item[1], (list, tuple)) and len(item[1]) >= 2:
                            _, (txt, conf) = item
                            if isinstance(conf, (int, float)):
                                confs.append(float(conf))
                        # Alternative format: direct confidence value
                        elif isinstance(item, (int, float)):
                            confs.append(float(item))
                        # Nested list format
                        elif isinstance(item, list):
                            for sub in item:
                                if isinstance(sub, list) and len(sub) >= 2:
                                    try:
                                        if len(sub[1]) >= 2 and isinstance(sub[1][1], (int, float)):
                                            confs.append(float(sub[1][1]))
                                    except (IndexError, TypeError):
                                        continue
                    except (IndexError, TypeError, ValueError):
                        continue
    except Exception as e:
        print(f"Confidence calculation error: {e}")
    
    if not confs:
        print("No confidence scores found, returning default 0.8")
        return 0.8  # Default confidence if we can't calculate
    
    avg_conf = sum(confs) / len(confs)
    print(f"Calculated average confidence: {avg_conf:.3f} from {len(confs)} scores")
    return avg_conf

def merge_text_from_ocr_results(ocr_results: List[Any]) -> str:
    """Merge text from OCR results"""
    lines = []
    
    print(f"Processing OCR results: {len(ocr_results) if ocr_results else 0} pages")
    
    for page_idx, r in enumerate(ocr_results):
        if not r:
            continue
        
        print(f"Page {page_idx}: type={type(r)}")
        
        # New PaddleOCR format with rec_texts field (dictionary format)
        if isinstance(r, dict):
            print(f"Dictionary format - keys: {list(r.keys())}")
            
            if 'rec_texts' in r:
                texts = r['rec_texts']
                print(f"Found rec_texts with {len(texts) if isinstance(texts, list) else 0} items")
                if isinstance(texts, list):
                    for i, text in enumerate(texts):
                        if isinstance(text, str) and text.strip():
                            clean_text = text.strip()
                            lines.append(clean_text)
                            print(f"  Text {i}: '{clean_text}'")
            continue
            
        # Handle old format (list format)
        elif isinstance(r, list):
            print(f"List format with {len(r)} items")
            
            # Try to process each item in the list
            for item_idx, item in enumerate(r):
                try:
                    if item is None:
                        continue
                    
                    print(f"  Item {item_idx}: type={type(item)}")
                    
                    # Check if it's an OCRResult object
                    if hasattr(item, 'rec_texts'):
                        print(f"    Found OCRResult object with rec_texts")
                        texts = item.rec_texts
                        if isinstance(texts, list):
                            for i, text in enumerate(texts):
                                if isinstance(text, str) and text.strip():
                                    clean_text = text.strip()
                                    lines.append(clean_text)
                                    print(f"    Extracted text {i}: '{clean_text}'")
                        continue
                    
                    # Also check if it's a dictionary (in case of mixed formats)
                    if isinstance(item, dict) and 'rec_texts' in item:
                        print(f"    Found dictionary with rec_texts")
                        texts = item['rec_texts']
                        if isinstance(texts, list):
                            for i, text in enumerate(texts):
                                if isinstance(text, str) and text.strip():
                                    clean_text = text.strip()
                                    lines.append(clean_text)
                                    print(f"    Extracted text {i}: '{clean_text}'")
                        continue
                    
                    # Standard format: [bbox, (text, confidence)]
                    if isinstance(item, list) and len(item) >= 2:
                        bbox, text_info = item[0], item[1]
                        
                        if isinstance(text_info, (list, tuple)) and len(text_info) >= 1:
                            text = text_info[0]
                            if isinstance(text, str) and text.strip():
                                clean_text = text.strip()
                                lines.append(clean_text)
                                print(f"    Extracted: '{clean_text}'")
                    
                except Exception as e:
                    print(f"  Error processing item {item_idx}: {e}")
                    continue
    
    if lines:
        extracted_text = "\n".join(lines)
        print(f"✅ Successfully extracted {len(lines)} text lines")
        print(f"Total text length: {len(extracted_text)} characters")
        print(f"First 200 chars: {extracted_text[:200]}...")
        return extracted_text
    else:
        print("❌ No text extracted from OCR results")
        return "No text detected"

def run_paddle_ocr(image_path: str, mode: str = "fast", use_table: bool = False, use_layout: bool = False) -> Dict[str, Any]:
    """Run PaddleOCR on image with preprocessing"""
    if ocr_fast is None or ocr_heavy is None:
        return {
            "result": [],
            "avg_confidence": 0.0,
            "processed_image": image_path,
            "error": "PaddleOCR not properly initialized"
        }
    
    proc = deskew_and_normalize_image(image_path)
    ocr_engine = ocr_fast if mode == "fast" else ocr_heavy
    
    try:
        # Try different OCR call methods based on PaddleOCR version
        result = None
        try:
            result = ocr_engine.ocr(proc, cls=True)
            print(f"OCR with cls=True succeeded. Result type: {type(result)}")
        except (TypeError, Exception) as e:
            print(f"OCR with cls=True failed: {e}")
            try:
                result = ocr_engine.ocr(proc)
                print(f"OCR without cls succeeded. Result type: {type(result)}")
            except Exception as e2:
                print(f"OCR without cls failed: {e2}")
                # Last resort: try with image path directly
                result = ocr_engine.ocr(image_path)
                print(f"OCR with original image succeeded. Result type: {type(result)}")
        
        # Debug: Print raw result structure
        print(f"Raw OCR result: {result}")
        print(f"Result length: {len(result) if result else 0}")
        if result and len(result) > 0:
            print(f"First page result: {result[0]}")
        
        # Handle case where result might be None or empty
        if result is None or not result:
            result = []
        
        avg_conf = calc_avg_confidence(result)
        print(f"Calculated confidence: {avg_conf}")
        
    except Exception as e:
        print(f"OCR processing completely failed: {e}")
        return {
            "result": [],
            "avg_confidence": 0.0,
            "processed_image": proc,
            "error": f"OCR processing failed: {str(e)}"
        }
    
    out = {
        "result": result, 
        "avg_confidence": avg_conf, 
        "processed_image": proc
    }
    
    # Table and layout hooks (implemented in table_service.py)
    if use_table:
        from .table_service import run_table_recognition_with_cli
        out["table_cli"] = run_table_recognition_with_cli(image_path)
    
    if use_layout:
        from .table_service import run_layout_parsing_with_cli
        out["layout_cli"] = run_layout_parsing_with_cli(image_path)
    
    return out

def ocr_with_ensemble(image_path: str) -> Dict[str, Any]:
    """Run OCR with ensemble (fast first, fallback to heavy if needed)"""
    fast = run_paddle_ocr(image_path, mode="fast")
    
    if fast["avg_confidence"] >= CONFIDENCE_THRESHOLD:
        fast["used"] = "fast"
        return fast
    
    heavy = run_paddle_ocr(image_path, mode="heavy")
    heavy["used"] = "heavy"
    
    if heavy["avg_confidence"] >= fast["avg_confidence"]:
        return heavy
    else:
        return fast

def run_paddle_ocr_on_image(image_path: str, use_table: bool = False, use_layout: bool = False) -> Dict[str, Any]:
    """Legacy function from main.py - wrapper around run_paddle_ocr"""
    return run_paddle_ocr(image_path, use_table=use_table, use_layout=use_layout)

import cv2
import tempfile
from typing import List, Dict, Any

def extract_floorplan_labels_from_image(image_path: str) -> List[Dict[str, Any]]:
    """Extract room labels from floorplan images"""
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        return []
    
    # morphological operations: enhance text-like regions
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3,3))
    th = cv2.adaptiveThreshold(img, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 15, 9)
    inv = 255 - th
    
    # find contours
    contours, _ = cv2.findContours(inv, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    candidates = []
    h, w = img.shape
    
    for cnt in contours:
        x, y, ww, hh = cv2.boundingRect(cnt)
        # heuristics: filter by size
        if ww < 10 or hh < 5: 
            continue
        if ww > w * 0.9 and hh > h * 0.9: 
            continue
        candidates.append((x, y, ww, hh))
    
    # crop and return candidates for OCR
    results = []
    for (x, y, ww, hh) in candidates:
        crop_file = tempfile.NamedTemporaryFile(delete=False, suffix=".png").name
        img_color = cv2.imread(image_path)
        crop = img_color[y:y+hh, x:x+ww]
        cv2.imwrite(crop_file, crop)
        results.append({
            "bbox": (x, y, ww, hh), 
            "crop_path": crop_file
        })
    
    return results

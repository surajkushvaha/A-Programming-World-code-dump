import cv2
import tempfile
from typing import Optional

def deskew_and_normalize_image(img_path: str) -> str:
    """
    Simple deskew: loads image, finds largest contours orientation, rotate if needed.
    Returns path to processed image (new temp file).
    """
    img = cv2.imread(img_path, cv2.IMREAD_COLOR)
    if img is None:
        return img_path
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    # threshold and find contours
    th = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
    coords = cv2.findNonZero(255 - th)
    if coords is None:
        return img_path
    
    rect = cv2.minAreaRect(coords)
    angle = rect[-1]
    # correct angle
    if angle < -45:
        angle = -(90 + angle)
    else:
        angle = -angle
    
    (h, w) = img.shape[:2]
    M = cv2.getRotationMatrix2D((w // 2, h // 2), angle, 1.0)
    rotated = cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
    cv2.imwrite(tmp.name, rotated)
    return tmp.name

def crop_roi_from_image(img_path: str, roi: dict) -> str:
    """Crop region of interest from image"""
    x, y, w, h = roi.get("x"), roi.get("y"), roi.get("w"), roi.get("h")
    if not all([x is not None, y is not None, w is not None, h is not None]):
        return img_path
    
    img = cv2.imread(img_path)
    if img is None:
        return img_path
    
    crop = img[y:y+h, x:x+w]
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
    cv2.imwrite(tmp.name, crop)
    return tmp.name

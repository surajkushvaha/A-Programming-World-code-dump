import fitz
from pdf2image import convert_from_path
import tempfile
from typing import List, Tuple, Any
from ..config.settings import PDF_SAMPLE_PAGES, TEXT_LENGTH_THRESHOLD, DRAWING_THRESHOLD

def is_digital_pdf(pdf_path: str, text_threshold: int = TEXT_LENGTH_THRESHOLD) -> bool:
    """Return True if PDF has extractable text content (digital); else scanned."""
    doc = fitz.open(pdf_path)
    total_text_len = 0
    page_count = len(doc)
    sample_pages = min(page_count, PDF_SAMPLE_PAGES)
    
    for i in range(sample_pages):
        page = doc.load_page(i)
        txt = page.get_text("text")
        total_text_len += len(txt.strip())
    
    doc.close()
    return total_text_len > text_threshold

def is_design_pdf(pdf_path: str, drawing_threshold: int = DRAWING_THRESHOLD) -> bool:
    """Detect CAD/engineering-type PDF by counting vector drawing primitives per page."""
    doc = fitz.open(pdf_path)
    
    for i in range(min(3, len(doc))):
        page = doc.load_page(i)
        drawings = page.get_drawings()
        text = page.get_text("text").strip()
        
        if len(drawings) > drawing_threshold and len(text) < 200:
            doc.close()
            return True
    
    doc.close()
    return False

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract text from digital PDF"""
    doc = fitz.open(pdf_path)
    out = []
    for page in doc:
        out.append(page.get_text("text"))
    doc.close()
    return "\n".join(out)

def pdf_to_images(pdf_path: str, dpi: int = 300, first_n: int = None) -> List[str]:
    """Convert PDF pages to images"""
    pages = convert_from_path(pdf_path, dpi=dpi)
    tmp_files = []
    
    if first_n is not None:
        pages = pages[:first_n]
    
    for i, pil_img in enumerate(pages):
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".png")
        pil_img.save(tmp.name, "PNG")
        tmp_files.append(tmp.name)
    
    return tmp_files

def extract_vector_text_blocks_from_pdf(pdf_path: str) -> List[Tuple[int, Any]]:
    """Return list of (page_number, blocks) where blocks are PyMuPDF text blocks"""
    doc = fitz.open(pdf_path)
    out = []
    
    for i in range(len(doc)):
        page = doc.load_page(i)
        blocks = page.get_text("blocks")
        if blocks:
            out.append((i, blocks))
    
    doc.close()
    return out

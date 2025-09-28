import subprocess
import tempfile
import sys
import json
from pathlib import Path
from typing import Dict, Any

def run_table_recognition_with_cli(image_path: str) -> Dict[str, Any]:
    """
    Run PaddleOCR table recognition using CLI fallback
    """
    out_dir = tempfile.mkdtemp(prefix="paddle_table_")
    cmd = [
        sys.executable, '-m', 'paddleocr',
        '--image_dir', image_path,
        '--use_table_detect', 'True',
        '--use_table_structure', 'True',
        '--output', out_dir,
    ]
    
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
        stdout = proc.stdout
        stderr = proc.stderr
        
        html_files = list(Path(out_dir).glob('**/*.html'))
        html = None
        if html_files:
            html = html_files[0].read_text(encoding='utf-8')
        
        return {
            "ok": True, 
            "html": html, 
            "stdout": stdout, 
            "stderr": stderr, 
            "out_dir": out_dir
        }
    except Exception as e:
        return {"ok": False, "error": str(e)}

def run_layout_parsing_with_cli(image_path: str) -> Dict[str, Any]:
    """
    Run layout parsing (PP-Structure / PP-Layout) via paddleocr CLI
    """
    out_dir = tempfile.mkdtemp(prefix="paddle_layout_")
    cmd = [
        sys.executable, '-m', 'paddleocr',
        '--image_dir', image_path,
        '--use_layout', 'True',
        '--output', out_dir,
    ]
    
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
        stdout = proc.stdout
        stderr = proc.stderr
        
        json_files = list(Path(out_dir).glob('**/*.json'))
        parsed = None
        if json_files:
            parsed = json.loads(json_files[0].read_text(encoding='utf-8'))
        
        return {
            "ok": True, 
            "parsed": parsed, 
            "stdout": stdout, 
            "stderr": stderr, 
            "out_dir": out_dir
        }
    except Exception as e:
        return {"ok": False, "error": str(e)}

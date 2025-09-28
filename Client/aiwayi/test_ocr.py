#!/usr/bin/env python3
"""Test OCR on specific image to debug text detection issues"""

import sys
import os
from pathlib import Path

# Add current directory to path
sys.path.append('.')

try:
    from multimodal_pipeline.services.ocr_service import run_paddle_ocr
    from multimodal_pipeline.core.preprocessor import deskew_and_normalize_image
    from paddleocr import PaddleOCR
    import cv2
    import numpy as np
    
    def test_image_ocr(image_path):
        """Test OCR on image with detailed debugging"""
        print(f"=== Testing OCR on: {image_path} ===")
        
        if not os.path.exists(image_path):
            print(f"❌ Image not found: {image_path}")
            return
            
        # 1. Check image properties
        print("\n1. Image Analysis:")
        try:
            img = cv2.imread(image_path)
            if img is None:
                print("❌ Could not load image with cv2")
                return
                
            height, width = img.shape[:2]
            print(f"   Dimensions: {width}x{height}")
            print(f"   Channels: {img.shape[2] if len(img.shape) > 2 else 1}")
            print(f"   File size: {os.path.getsize(image_path)} bytes")
            
            # Check if image is too dark/light
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            mean_brightness = np.mean(gray)
            print(f"   Mean brightness: {mean_brightness:.1f}")
            
        except Exception as e:
            print(f"❌ Image analysis failed: {e}")
            return
            
        # 2. Test preprocessing
        print("\n2. Preprocessing Test:")
        try:
            processed_img = deskew_and_normalize_image(image_path)
            print(f"   ✅ Preprocessing successful: {type(processed_img)}")
            
            if isinstance(processed_img, np.ndarray):
                proc_height, proc_width = processed_img.shape[:2]
                print(f"   Processed dimensions: {proc_width}x{proc_height}")
        except Exception as e:
            print(f"   ❌ Preprocessing failed: {e}")
            processed_img = image_path  # Use original
            
        # 3. Test direct PaddleOCR
        print("\n3. Direct PaddleOCR Test:")
        try:
            # Try simple PaddleOCR initialization
            ocr_simple = PaddleOCR(use_angle_cls=True, lang='en', show_log=False)
            
            # Test with original image
            print("   Testing with original image...")
            result_orig = ocr_simple.ocr(image_path)
            print(f"   Original result: {len(result_orig) if result_orig else 0} pages")
            
            if result_orig and result_orig[0]:
                print(f"   Found {len(result_orig[0])} text blocks")
                for i, item in enumerate(result_orig[0][:3]):  # Show first 3
                    try:
                        bbox, (text, conf) = item
                        print(f"     Block {i+1}: '{text}' (conf: {conf:.3f})")
                    except:
                        print(f"     Block {i+1}: {item}")
            else:
                print("   ❌ No text detected with original image")
                
            # Test with preprocessed image
            if isinstance(processed_img, np.ndarray):
                print("   Testing with preprocessed image...")
                result_proc = ocr_simple.ocr(processed_img)
                print(f"   Preprocessed result: {len(result_proc) if result_proc else 0} pages")
                
                if result_proc and result_proc[0]:
                    print(f"   Found {len(result_proc[0])} text blocks")
                    for i, item in enumerate(result_proc[0][:3]):  # Show first 3
                        try:
                            bbox, (text, conf) = item
                            print(f"     Block {i+1}: '{text}' (conf: {conf:.3f})")
                        except:
                            print(f"     Block {i+1}: {item}")
                else:
                    print("   ❌ No text detected with preprocessed image")
                    
        except Exception as e:
            print(f"   ❌ Direct PaddleOCR failed: {e}")
            
        # 4. Test our OCR service
        print("\n4. OCR Service Test:")
        try:
            result_fast = run_paddle_ocr(image_path, mode="fast")
            print(f"   Fast mode result: {result_fast}")
            
            result_heavy = run_paddle_ocr(image_path, mode="heavy")
            print(f"   Heavy mode result: {result_heavy}")
        except Exception as e:
            print(f"   ❌ OCR service failed: {e}")
            
        print("\n=== Test Complete ===")
    
    # Test the specific image
    image_path = "uploads/0e4317bc-39e9-4d0e-b46b-798f096c5046_Screenshot 2025-09-13 232640.png"
    test_image_ocr(image_path)
    
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Please ensure all dependencies are installed:")
    print("  pip install paddleocr opencv-python numpy")
except Exception as e:
    print(f"❌ Unexpected error: {e}")

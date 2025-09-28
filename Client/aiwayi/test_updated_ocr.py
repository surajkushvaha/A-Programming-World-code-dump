#!/usr/bin/env python3
"""Quick test of the updated OCR functions"""

import sys
import os
sys.path.append('.')

try:
    from multimodal_pipeline.services.ocr_service import run_paddle_ocr, merge_text_from_ocr_results, calc_avg_confidence
    
    def test_updated_ocr():
        image_path = "uploads/0e4317bc-39e9-4d0e-b46b-798f096c5046_Screenshot 2025-09-13 232640.png"
        
        if not os.path.exists(image_path):
            print(f"❌ Image not found: {image_path}")
            return
            
        print("=== Testing Updated OCR ===")
        
        # Test fast mode
        print("\n1. Testing fast mode...")
        result = run_paddle_ocr(image_path, mode="fast")
        
        print(f"Result keys: {result.keys()}")
        print(f"Average confidence: {result.get('avg_confidence', 'N/A')}")
        
        if 'result' in result and result['result']:
            raw_result = result['result']
            print(f"Raw result type: {type(raw_result)}")
            print(f"Number of pages: {len(raw_result)}")
            
            # Test text extraction
            extracted_text = merge_text_from_ocr_results(raw_result)
            print(f"\nExtracted text ({len(extracted_text)} chars):")
            print("=" * 50)
            print(extracted_text)
            print("=" * 50)
            
            # Test confidence calculation
            confidence = calc_avg_confidence(raw_result)
            print(f"\nConfidence: {confidence:.3f}")
        
        print("\n=== Test Complete ===")
    
    test_updated_ocr()
    
except Exception as e:
    print(f"❌ Test failed: {e}")
    import traceback
    traceback.print_exc()

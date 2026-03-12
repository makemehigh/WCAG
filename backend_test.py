import requests
import sys
import base64
from datetime import datetime
from PIL import Image
from io import BytesIO
import json

class AccessLensAPITester:
    def __init__(self, base_url="https://inclusive-text.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.scan_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, response_type='json'):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                if response_type == 'json':
                    try:
                        return success, response.json()
                    except:
                        return success, {}
                else:
                    return success, response.content
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")

            return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def create_test_image(self):
        """Create a simple test image with text"""
        # Create a simple image with text
        img = Image.new('RGB', (400, 200), color='white')
        
        # Convert to base64
        buffer = BytesIO()
        img.save(buffer, format='PNG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return img_str

    def test_health_check(self):
        """Test API health check"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "",
            200
        )
        return success

    def test_scan_image(self):
        """Test image scanning with OCR"""
        # Create test image
        test_image = self.create_test_image()
        
        success, response = self.run_test(
            "Image Scan OCR",
            "POST",
            "scan",
            200,
            data={
                "image_base64": test_image,
                "settings": {}
            }
        )
        
        if success and 'id' in response:
            self.scan_id = response['id']
            print(f"   Scan ID: {self.scan_id}")
            print(f"   Extracted Text: {response.get('extracted_text', 'N/A')}")
        
        return success

    def test_text_to_speech(self):
        """Test text-to-speech functionality"""
        success, audio_data = self.run_test(
            "Text-to-Speech",
            "POST",
            "text-to-speech",
            200,
            data={
                "text": "Hello, this is a test message for text to speech.",
                "voice": "alloy",
                "speed": 1.0
            },
            response_type='binary'
        )
        
        if success:
            print(f"   Audio data size: {len(audio_data)} bytes")
        
        return success

    def test_get_scans(self):
        """Test retrieving scan history"""
        success, response = self.run_test(
            "Get Scan History",
            "GET",
            "scans",
            200
        )
        
        if success:
            print(f"   Found {len(response)} scans in history")
        
        return success

    def test_delete_scan(self):
        """Test deleting a scan"""
        if not self.scan_id:
            print("❌ No scan ID available for deletion test")
            return False
            
        success, response = self.run_test(
            "Delete Scan",
            "DELETE",
            f"scans/{self.scan_id}",
            200
        )
        
        return success

    def test_save_settings(self):
        """Test saving accessibility settings"""
        success, response = self.run_test(
            "Save Settings",
            "POST",
            "settings",
            200,
            data={
                "font_size": "lg",
                "high_contrast": True,
                "color_blind_mode": "protanopia"
            }
        )
        
        if success:
            print(f"   Settings saved with ID: {response.get('id', 'N/A')}")
        
        return success

    def test_get_settings(self):
        """Test retrieving accessibility settings"""
        success, response = self.run_test(
            "Get Settings",
            "GET",
            "settings",
            200
        )
        
        if success:
            print(f"   Font size: {response.get('font_size', 'N/A')}")
            print(f"   High contrast: {response.get('high_contrast', 'N/A')}")
            print(f"   Color blind mode: {response.get('color_blind_mode', 'N/A')}")
        
        return success

    def test_invalid_requests(self):
        """Test error handling with invalid requests"""
        print("\n🔍 Testing Error Handling...")
        
        # Test empty image scan
        success, _ = self.run_test(
            "Empty Image Scan",
            "POST",
            "scan",
            400,
            data={"image_base64": "", "settings": {}}
        )
        
        # Test empty TTS
        success2, _ = self.run_test(
            "Empty TTS Request",
            "POST",
            "text-to-speech",
            400,
            data={"text": "", "voice": "alloy"}
        )
        
        # Test delete non-existent scan
        success3, _ = self.run_test(
            "Delete Non-existent Scan",
            "DELETE",
            "scans/non-existent-id",
            404
        )
        
        return success and success2 and success3

def main():
    print("🚀 Starting AccessLens API Tests")
    print("=" * 50)
    
    tester = AccessLensAPITester()
    
    # Run all tests
    tests = [
        tester.test_health_check,
        tester.test_scan_image,
        tester.test_text_to_speech,
        tester.test_get_scans,
        tester.test_save_settings,
        tester.test_get_settings,
        tester.test_delete_scan,
        tester.test_invalid_requests,
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())
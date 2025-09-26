import requests
import json

def test_api_connection():
    """Test if the API server is running and accessible"""
    try:
        # Test the health endpoint
        response = requests.get("http://127.0.0.1:8000/api/v1/health", timeout=5)
        if response.status_code == 200:
            print("✅ API Health Check: SUCCESS")
            print(f"Response: {response.json()}")
            return True
        else:
            print(f"❌ API Health Check: FAILED with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ API Health Check: FAILED with error: {e}")
        return False

def test_analysis_endpoint():
    """Test the analysis endpoint"""
    try:
        # Test data
        test_data = {
            "texts": ["I support this policy."],
            "include_explanation": False
        }
        
        # Test the analysis endpoint
        response = requests.post("http://127.0.0.1:8000/api/analyze", json=test_data, timeout=30)
        if response.status_code == 200:
            print("✅ API Analysis Endpoint: SUCCESS")
            print(f"Response: {response.json()}")
            return True
        else:
            print(f"❌ API Analysis Endpoint: FAILED with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ API Analysis Endpoint: FAILED with error: {e}")
        return False

if __name__ == "__main__":
    print("Testing API Connection...")
    print("=" * 50)
    
    health_ok = test_api_connection()
    print()
    
    if health_ok:
        analysis_ok = test_analysis_endpoint()
        print()
        
        if analysis_ok:
            print("🎉 All API tests passed! The API is working correctly.")
        else:
            print("⚠️  API health check passed but analysis endpoint failed.")
    else:
        print("💥 API connection failed. Please make sure the API server is running.")
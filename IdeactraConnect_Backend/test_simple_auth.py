import urllib.request
import urllib.error
import json
import random
import sys

BASE_URL = "http://127.0.0.1:8000"

def make_request(path, payload, expected_status):
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        url,
        data=data,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    try:
        with urllib.request.urlopen(req) as response:
            status = response.status
            body = json.loads(response.read().decode('utf-8'))
            print(f"POST {path} -> SUCCESS: Status {status}")
            if status != expected_status:
                print(f"  [ERROR] Expected status {expected_status}, got {status}")
                sys.exit(1)
            return body
    except urllib.error.HTTPError as e:
        status = e.code
        body = json.loads(e.read().decode('utf-8'))
        print(f"POST {path} -> FAILED: Status {status}, Response: {body}")
        if status != expected_status:
            print(f"  [ERROR] Expected status {expected_status}, got {status}")
            sys.exit(1)
        return body
    except Exception as e:
        print(f"  [ERROR] Connection or other exception occurred: {e}")
        sys.exit(1)

def run_tests():
    print("Starting Auth Simplification Verification Tests...")
    
    # Generate a unique email for registration
    random_num = random.randint(100000, 999999)
    email = f"test_user_{random_num}@example.com"
    password = "Password123!"
    full_name = "Auth Test User"
    
    # 1. Test registration (should succeed with 201)
    print("\n--- 1. Testing Registration ---")
    reg_payload = {
        "full_name": full_name,
        "email": email,
        "password": password
    }
    reg_resp = make_request("/auth/register", reg_payload, 201)
    assert reg_resp.get("message") == "User registered successfully.", f"Unexpected reg msg: {reg_resp}"
    
    # 2. Test login (should succeed with 200)
    print("\n--- 2. Testing Login ---")
    login_payload = {
        "email": email,
        "password": password
    }
    login_resp = make_request("/auth/login", login_payload, 200)
    assert "access_token" in login_resp, "access_token missing in login response"
    assert login_resp.get("token_type") == "bearer", f"Unexpected token_type: {login_resp.get('token_type')}"
    
    # 3. Test duplicate email registration (should fail with 409)
    print("\n--- 3. Testing Duplicate Registration ---")
    dup_resp = make_request("/auth/register", reg_payload, 409)
    assert "detail" in dup_resp, "detail key missing in error response"
    
    # 4. Test login with wrong password (should fail with 401)
    print("\n--- 4. Testing Invalid Password Login ---")
    wrong_login_payload = {
        "email": email,
        "password": "WrongPassword123!"
    }
    wrong_resp = make_request("/auth/login", wrong_login_payload, 401)
    assert "detail" in wrong_resp, "detail key missing in error response"
    
    print("\nAll auth tests PASSED successfully! 🎉")

if __name__ == "__main__":
    run_tests()

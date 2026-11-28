import urllib.request
import urllib.error
import json
import random
import sys

BASE_URL = "http://127.0.0.1:8000"

def make_request(path, payload=None, token=None, method='POST', expected_status=200):
    url = f"{BASE_URL}{path}"
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = f"Bearer {token}"
    
    data = json.dumps(payload).encode('utf-8') if payload is not None else None
    
    req = urllib.request.Request(
        url,
        data=data,
        headers=headers,
        method=method
    )
    try:
        with urllib.request.urlopen(req) as response:
            status = response.status
            body = json.loads(response.read().decode('utf-8'))
            print(f"{method} {path} -> SUCCESS: Status {status}")
            if status != expected_status:
                print(f"  [ERROR] Expected status {expected_status}, got {status}")
                sys.exit(1)
            return body
    except urllib.error.HTTPError as e:
        status = e.code
        try:
            body = json.loads(e.read().decode('utf-8'))
        except Exception:
            body = e.read().decode('utf-8')
        print(f"{method} {path} -> FAILED: Status {status}, Response: {body}")
        if status != expected_status:
            print(f"  [ERROR] Expected status {expected_status}, got {status}")
            sys.exit(1)
        return body
    except Exception as e:
        print(f"  [ERROR] Connection or other exception occurred: {e}")
        sys.exit(1)

def run_tests():
    print("Starting Connection API Integration Tests...")
    
    # 1. Register User A and User B
    random_num = random.randint(100000, 999999)
    email_a = f"user_a_{random_num}@example.com"
    email_b = f"user_b_{random_num}@example.com"
    password = "Password123!"
    
    print("\n--- 1. Register User A and User B ---")
    reg_a = make_request("/auth/register", {"full_name": "User A", "email": email_a, "password": password}, expected_status=201)
    reg_b = make_request("/auth/register", {"full_name": "User B", "email": email_b, "password": password}, expected_status=201)
    
    # 2. Login both to get tokens
    print("\n--- 2. Login both ---")
    login_a = make_request("/auth/login", {"email": email_a, "password": password}, expected_status=200)
    login_b = make_request("/auth/login", {"email": email_b, "password": password}, expected_status=200)
    
    token_a = login_a["access_token"]
    token_b = login_b["access_token"]
    
    # Get profiles to know IDs
    profile_a = make_request("/profile/me", token=token_a, method="GET", expected_status=200)
    profile_b = make_request("/profile/me", token=token_b, method="GET", expected_status=200)
    
    id_a = profile_a["id"]
    id_b = profile_b["id"]
    
    print(f"User A ID: {id_a}, User B ID: {id_b}")
    
    # 3. Check status (should be not_connected)
    print("\n--- 3. Check status from User A to B ---")
    status_res = make_request(f"/connections/status/{id_b}", token=token_a, method="GET", expected_status=200)
    assert status_res["status"] == "not_connected"
    
    # 4. User A sends connection request to User B
    print("\n--- 4. Send connection request A -> B ---")
    req_res = make_request(f"/connections/request/{id_b}", token=token_a, method="POST", expected_status=201)
    request_id = req_res["request_id"]
    assert req_res["status"] == "pending"
    
    # 5. Check status in both directions
    print("\n--- 5. Check status in both directions ---")
    status_a = make_request(f"/connections/status/{id_b}", token=token_a, method="GET", expected_status=200)
    status_b = make_request(f"/connections/status/{id_a}", token=token_b, method="GET", expected_status=200)
    assert status_a["status"] == "pending_sent"
    assert status_b["status"] == "pending_received"
    
    # 6. Fetch pending requests for User B
    print("\n--- 6. Fetch pending requests for User B ---")
    pending_b = make_request("/connections/pending", token=token_b, method="GET", expected_status=200)
    assert len(pending_b) == 1
    assert pending_b[0]["sender"]["id"] == id_a
    assert pending_b[0]["sender"]["full_name"] == "User A"
    
    # 7. User B accepts connection request
    print("\n--- 7. User B accepts request ---")
    accept_res = make_request(f"/connections/accept/{request_id}", token=token_b, method="POST", expected_status=200)
    assert accept_res["status"] == "accepted"
    
    # 8. Check status (should be connected)
    print("\n--- 8. Check status (should be connected) ---")
    status_a = make_request(f"/connections/status/{id_b}", token=token_a, method="GET", expected_status=200)
    status_b = make_request(f"/connections/status/{id_a}", token=token_b, method="GET", expected_status=200)
    assert status_a["status"] == "connected"
    assert status_b["status"] == "connected"
    
    # 9. Get connections for both
    print("\n--- 9. Get connections for both ---")
    conns_a = make_request("/connections/my-connections", token=token_a, method="GET", expected_status=200)
    conns_b = make_request("/connections/my-connections", token=token_b, method="GET", expected_status=200)
    assert len(conns_a) == 1
    assert conns_a[0]["id"] == id_b
    assert len(conns_b) == 1
    assert conns_b[0]["id"] == id_a
    
    # 10. Remove connection from User A
    print("\n--- 10. Remove connection from User A ---")
    remove_res = make_request(f"/connections/remove/{id_b}", token=token_a, method="DELETE", expected_status=200)
    
    # 11. Check status (should be not_connected)
    print("\n--- 11. Check status (should be not_connected) ---")
    status_a = make_request(f"/connections/status/{id_b}", token=token_a, method="GET", expected_status=200)
    assert status_a["status"] == "not_connected"
    
    print("\nAll connection integration tests PASSED successfully! 🎉")

if __name__ == "__main__":
    run_tests()

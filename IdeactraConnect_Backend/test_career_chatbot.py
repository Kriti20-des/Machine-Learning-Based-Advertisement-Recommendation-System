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
        
    data = None
    if payload is not None:
        data = json.dumps(payload).encode('utf-8')
        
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
        body = json.loads(e.read().decode('utf-8'))
        print(f"{method} {path} -> RESPONDED with status {status}: {body}")
        if status != expected_status:
            print(f"  [ERROR] Expected status {expected_status}, got {status}")
            sys.exit(1)
        return body
    except Exception as e:
        print(f"  [ERROR] Connection or other exception occurred: {e}")
        sys.exit(1)

def run_tests():
    print("Starting Advanced Knowledge-Based Career Chatbot Tests...")
    
    # 1. Register a test user
    random_num = random.randint(100000, 999999)
    email = f"adv_chatbot_{random_num}@example.com"
    password = "Password123!"
    full_name = "Advanced Chatbot Tester"
    
    print("\n--- 1. Registering Test User ---")
    reg_payload = {
        "full_name": full_name,
        "email": email,
        "password": password
    }
    make_request("/auth/register", reg_payload, expected_status=201)
    
    # 2. Login
    print("\n--- 2. Logging In ---")
    login_payload = {
        "email": email,
        "password": password
    }
    login_resp = make_request("/auth/login", login_payload, expected_status=200)
    token = login_resp.get("access_token")
    assert token, "Token not found in login response"
    
    # 3. Test exact keyword and learning format (Python)
    print("\n--- 3. Testing Python Basics & Format ---")
    python_payload = {"message": "Tell me about Python"}
    resp = make_request("/chat", python_payload, token=token, expected_status=200)
    reply = resp.get("reply")
    print("Reply:", reply)
    assert "python" in reply.lower(), "Response does not match Python basics format"
    
    # 4. Test Pronoun Context Resolution (Pronoun 'it' should map to 'Python')
    print("\n--- 4. Testing Context Memory (Pronoun 'it') ---")
    pronoun_payload = {"message": "What frameworks use it?"}
    # This should resolve 'it' to 'Python' because the previous query was Python
    resp = make_request("/chat", pronoun_payload, token=token, expected_status=200)
    reply = resp.get("reply")
    print("Reply:", reply)
    # The resolved query 'What frameworks use it? Python' should match Python and trigger python/frameworks response
    assert any(term in reply.lower() for term in ["django", "fastapi", "python"]), "Context resolution failed to map 'it' to Python"
    
    # 5. Test Multi-Keyword Detection (ATS + Resume + Placements)
    print("\n--- 5. Testing Multi-Keyword Detection (ATS + Resume + Placements) ---")
    multi_payload = {"message": "How do I optimize my resume for ATS in campus placements?"}
    resp = make_request("/chat", multi_payload, token=token, expected_status=200)
    reply = resp.get("reply")
    print("Reply:", reply)
    assert "ats" in reply.lower() and "resume" in reply.lower(), "Multi-intent matching failed"
    
    # 6. Test Specific Course/Domain Queries (MCA + Software Engineering)
    print("\n--- 6. Testing Specific Categories (MCA + Software Engineering) ---")
    special_payload = {"message": "What is the syllabus of MCA in Software Engineering?"}
    resp = make_request("/chat", special_payload, token=token, expected_status=200)
    reply = resp.get("reply")
    print("Reply:", reply)
    assert "mca" in reply.lower() or "software engineering" in reply.lower(), "Special category matching failed"
    
    # 7. Test Fallback list suggestions
    print("\n--- 7. Testing Fallback Response ---")
    fallback_payload = {"message": "Who painted the Mona Lisa?"}
    resp = make_request("/chat", fallback_payload, token=token, expected_status=200)
    reply = resp.get("reply")
    print("Reply:", reply)
    assert "mca guidance" in reply.lower() and "productivity" in reply.lower(), "Smart fallback response mismatch"
    
    # 8. Test Retrieve Chat History
    print("\n--- 8. Testing Retrieve Chat History ---")
    history = make_request("/chat/history", token=token, method='GET', expected_status=200)
    print(f"History retrieved: {len(history)} messages.")
    assert len(history) == 5, f"Expected 5 history entries, got {len(history)}"
    
    print("\nAll Advanced Career Chatbot verification tests PASSED successfully! 🎉")

if __name__ == "__main__":
    run_tests()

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
    print("Starting Messaging REST API Integration Tests...")
    
    # 1. Register User A and User B
    random_num = random.randint(100000, 999999)
    email_a = f"chat_a_{random_num}@example.com"
    email_b = f"chat_b_{random_num}@example.com"
    password = "Password123!"
    
    print("\n--- 1. Register User A and User B ---")
    reg_a = make_request("/auth/register", {"full_name": "Chat A", "email": email_a, "password": password}, expected_status=201)
    reg_b = make_request("/auth/register", {"full_name": "Chat B", "email": email_b, "password": password}, expected_status=201)
    
    # 2. Login both
    print("\n--- 2. Login both ---")
    login_a = make_request("/auth/login", {"email": email_a, "password": password}, expected_status=200)
    login_b = make_request("/auth/login", {"email": email_b, "password": password}, expected_status=200)
    
    token_a = login_a["access_token"]
    token_b = login_b["access_token"]
    
    # Get profile IDs
    id_a = make_request("/profile/me", token=token_a, method="GET")["id"]
    id_b = make_request("/profile/me", token=token_b, method="GET")["id"]
    
    print(f"User A ID: {id_a}, User B ID: {id_b}")
    
    # 3. Try starting a conversation BEFORE they are connected (should fail with 400)
    print("\n--- 3. Attempt conversation without connection (should fail) ---")
    make_request(f"/chat/conversation/{id_b}", token=token_a, method="POST", expected_status=400)
    
    # 4. Connect A and B
    print("\n--- 4. Connect User A and User B ---")
    req_res = make_request(f"/connections/request/{id_b}", token=token_a, method="POST", expected_status=201)
    request_id = req_res["request_id"]
    make_request(f"/connections/accept/{request_id}", token=token_b, method="POST", expected_status=200)
    
    # 5. Start conversation (should succeed now)
    print("\n--- 5. Start conversation (should succeed) ---")
    conv = make_request(f"/chat/conversation/{id_b}", token=token_a, method="POST", expected_status=200)
    conv_id = conv["id"]
    print(f"Created Conversation ID: {conv_id}")
    
    # 6. Verify B can also see the conversation
    print("\n--- 6. Get conversations for B ---")
    convs_b = make_request("/chat/conversations", token=token_b, method="GET", expected_status=200)
    assert len(convs_b) == 1
    assert convs_b[0]["id"] == conv_id
    assert convs_b[0]["other_participant"]["id"] == id_a
    
    # 7. Get messages history (should be empty)
    print("\n--- 7. Get messages history ---")
    msgs = make_request(f"/chat/messages/{conv_id}", token=token_a, method="GET", expected_status=200)
    assert len(msgs) == 0

    # 7.5. Send a message via POST /chat/message
    print("\n--- 7.5. Send a message ---")
    msg_payload = {"conversation_id": conv_id, "content": "Hello B!"}
    sent_msg = make_request("/chat/message", payload=msg_payload, token=token_a, method="POST", expected_status=200)
    assert sent_msg["content"] == "Hello B!"
    assert sent_msg["sender_id"] == id_a
    assert sent_msg["conversation_id"] == conv_id

    # 7.6. Verify message in history
    print("\n--- 7.6. Verify message in history ---")
    msgs = make_request(f"/chat/messages/{conv_id}", token=token_a, method="GET", expected_status=200)
    assert len(msgs) == 1
    assert msgs[0]["content"] == "Hello B!"
    
    # 8. Check unread count (should be 1)
    print("\n--- 8. Check unread count for B ---")
    unread = make_request("/chat/unread/count", token=token_b, method="GET", expected_status=200)
    assert unread["unread_count"] == 1
    
    print("\nAll chat REST integration tests PASSED successfully! 🎉")

if __name__ == "__main__":
    run_tests()

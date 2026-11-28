import urllib.request
import urllib.error
import json
import random
import sys

BASE_URL = "http://127.0.0.1:8000"

def make_request(path, payload=None, expected_status=200, token=None, method='GET'):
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
            resp_data = response.read().decode('utf-8')
            body = json.loads(resp_data) if resp_data else {}
            print(f"{method} {path} -> SUCCESS: Status {status}")
            if status != expected_status:
                print(f"  [ERROR] Expected status {expected_status}, got {status}")
                sys.exit(1)
            return body
    except urllib.error.HTTPError as e:
        status = e.code
        resp_data = e.read().decode('utf-8')
        body = json.loads(resp_data) if resp_data else {}
        print(f"{method} {path} -> RESPONDED with status {status}: {body}")
        if status != expected_status:
            print(f"  [ERROR] Expected status {expected_status}, got {status}")
            sys.exit(1)
        return body
    except Exception as e:
        print(f"  [ERROR] Connection or other exception occurred: {e}")
        sys.exit(1)

def run_tests():
    print("Starting Social & Posts Verification Tests...")
    
    # 1. Register two unique users
    num1 = random.randint(100000, 999999)
    num2 = random.randint(100000, 999999)
    
    user1_email = f"user1_{num1}@example.com"
    user2_email = f"user2_{num2}@example.com"
    password = "Password123!"
    
    print("\n--- 1. Registering Test Users ---")
    make_request("/auth/register", {"full_name": "Test User One", "email": user1_email, "password": password}, 201, method='POST')
    make_request("/auth/register", {"full_name": "Test User Two", "email": user2_email, "password": password}, 201, method='POST')
    
    # 2. Log in users and retrieve tokens
    print("\n--- 2. Logging In ---")
    u1_token = make_request("/auth/login", {"email": user1_email, "password": password}, 200, method='POST')["access_token"]
    u2_token = make_request("/auth/login", {"email": user2_email, "password": password}, 200, method='POST')["access_token"]
    
    # 3. Retrieve user profiles to get database IDs
    print("\n--- 3. Fetching Profile IDs ---")
    u1_id = make_request("/auth/me", token=u1_token)["id"]
    u2_id = make_request("/auth/me", token=u2_token)["id"]
    print(f"User 1 ID: {u1_id}, User 2 ID: {u2_id}")

    # 4. Check initial follow status (should be false)
    print("\n--- 4. Checking Initial Follow Status ---")
    status_u1_u2 = make_request(f"/follow/status/{u2_id}", token=u1_token, expected_status=200)
    assert status_u1_u2["is_following"] is False, f"Expected is_following=False, got {status_u1_u2}"

    # 5. User 1 follows User 2
    print("\n--- 5. User 1 Follows User 2 ---")
    follow_resp = make_request(f"/follow/{u2_id}", token=u1_token, expected_status=201, method='POST')
    assert follow_resp["is_following"] is True

    # 6. Check updated follow status
    print("\n--- 6. Checking Follow Status After Following ---")
    status_u1_u2 = make_request(f"/follow/status/{u2_id}", token=u1_token, expected_status=200)
    assert status_u1_u2["is_following"] is True, f"Expected is_following=True, got {status_u1_u2}"
    
    # 7. Check self-follow validation
    print("\n--- 7. Self Follow Check (Should fail) ---")
    self_follow_resp = make_request(f"/follow/{u1_id}", token=u1_token, expected_status=400, method='POST')
    assert "detail" in self_follow_resp, "Expected error detail"

    # 8. Create a post (User 1)
    print("\n--- 8. User 1 Creates a Post ---")
    post_payload = {
        "content": "Hello world! This is my first text post on IdeactraConnect.",
        "image_url": "http://example.com/image.jpg"
    }
    post_resp = make_request("/posts", payload=post_payload, expected_status=201, token=u1_token, method='POST')
    post_id = post_resp["id"]
    assert post_resp["content"] == post_payload["content"]
    assert post_resp["likes_count"] == 0
    assert post_resp["comments_count"] == 0

    # 9. Get feed (User 2)
    print("\n--- 9. User 2 Fetches Feed ---")
    feed = make_request("/posts", token=u2_token, expected_status=200)
    assert len(feed) > 0
    # Find the post we just created in the feed list
    found_post = next((p for p in feed if p["id"] == post_id), None)
    assert found_post is not None, "Created post not found in feed list"
    assert found_post["is_liked"] is False

    # 10. User 2 likes the post
    print("\n--- 10. User 2 Likes the Post ---")
    make_request(f"/posts/{post_id}/like", token=u2_token, expected_status=200, method='POST')

    # 11. Verify like state for User 2 (is_liked=True) vs User 1 (is_liked=False)
    print("\n--- 11. Verifying Like State and Counts ---")
    p_details_u2 = make_request(f"/posts/{post_id}", token=u2_token, expected_status=200)
    assert p_details_u2["likes_count"] == 1
    assert p_details_u2["is_liked"] is True

    p_details_u1 = make_request(f"/posts/{post_id}", token=u1_token, expected_status=200)
    assert p_details_u1["likes_count"] == 1
    assert p_details_u1["is_liked"] is False

    # 12. User 2 comments on the post
    print("\n--- 12. User 2 Comments on the Post ---")
    comment_payload = {"content": "Nice post! Looking forward to more."}
    comment_resp = make_request(f"/posts/{post_id}/comment", payload=comment_payload, expected_status=201, token=u2_token, method='POST')
    assert comment_resp["content"] == comment_payload["content"]
    assert comment_resp["author"]["id"] == u2_id

    # 13. Get comments list
    print("\n--- 13. Fetching Comments ---")
    comments = make_request(f"/posts/{post_id}/comments", token=u1_token, expected_status=200)
    assert len(comments) == 1
    assert comments[0]["content"] == comment_payload["content"]

    # 14. User 2 unlikes the post
    print("\n--- 14. User 2 Unlikes the Post ---")
    make_request(f"/posts/{post_id}/like", token=u2_token, expected_status=200, method='DELETE')
    p_details_u2 = make_request(f"/posts/{post_id}", token=u2_token, expected_status=200)
    assert p_details_u2["likes_count"] == 0
    assert p_details_u2["is_liked"] is False

    # 15. User 1 deletes their post
    print("\n--- 15. User 1 Deletes Their Post ---")
    make_request(f"/posts/{post_id}", token=u1_token, expected_status=204, method='DELETE')
    
    # Try fetching deleted post (should return 404)
    make_request(f"/posts/{post_id}", token=u1_token, expected_status=404)

    # 16. User 1 unfollows User 2
    print("\n--- 16. User 1 Unfollows User 2 ---")
    unfollow_resp = make_request(f"/follow/{u2_id}", token=u1_token, expected_status=200, method='DELETE')
    assert unfollow_resp["is_following"] is False

    status_u1_u2 = make_request(f"/follow/status/{u2_id}", token=u1_token, expected_status=200)
    assert status_u1_u2["is_following"] is False

    print("\nAll social and posts integration tests PASSED successfully! 🎉")

if __name__ == "__main__":
    run_tests()

# =============================================================================
# utils/jwt.py
# JWT (JSON Web Token) utility functions.
#
# How JWT works:
#   A JWT is a compact, URL-safe token made of 3 base64-encoded parts:
#     Header.Payload.Signature
#
#   Header   → algorithm used (HS256)
#   Payload  → claims: user_id, email, expiry (exp)
#   Signature→ HMAC-SHA256(Header + Payload, SECRET_KEY)
#              → guarantees the token was not tampered with
#
#   The server NEVER stores tokens — it simply re-verifies the signature
#   on every request. No database lookup needed for auth checks.
# =============================================================================

from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from fastapi import HTTPException, status
import os
from dotenv import load_dotenv

load_dotenv()

# ---------------------------------------------------------------------------
# Configuration — loaded from .env
# ---------------------------------------------------------------------------
SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    if os.getenv("ENV") == "production":
        raise RuntimeError("SECRET_KEY environment variable is not set in production!")
    SECRET_KEY = "change-me-in-local-development"
ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "43200")   # 30 days default (43200 minutes)
)


# ---------------------------------------------------------------------------
# Token creation
# ---------------------------------------------------------------------------
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Generates a signed JWT access token.

    Steps:
      1. Copy the payload data (so we don't mutate the caller's dict).
      2. Add an expiry claim ("exp") — jose uses this to auto-reject stale tokens.
      3. Sign with SECRET_KEY using HMAC-SHA256 (HS256).
      4. Return the compact token string: "xxxxx.yyyyy.zzzzz"

    Args:
        data:         A dict of claims to embed in the token.
                      Typically {"sub": str(user_id), "email": "..."}.
        expires_delta: Optional override for the expiry window.
                      Defaults to ACCESS_TOKEN_EXPIRE_MINUTES from .env.

    Returns:
        A signed JWT string ready to send to the client.
    """
    payload = data.copy()

    # Calculate expiry timestamp (always UTC)
    expire = datetime.now(timezone.utc) + (
        expires_delta if expires_delta
        else timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload.update({"exp": expire})

    # jose.jwt.encode() signs and serialises the token
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token


# ---------------------------------------------------------------------------
# Token verification
# ---------------------------------------------------------------------------
def verify_token(token: str) -> dict:
    """
    Decodes and validates a JWT token.

    Checks performed automatically by python-jose:
      ✔ Signature is valid (token was not tampered with)
      ✔ Token has not expired ("exp" claim)
      ✔ Algorithm matches what we expect (HS256)

    Args:
        token: The raw JWT string from the Authorization header.

    Returns:
        The decoded payload dict (e.g. {"sub": "3", "email": "..."}).

    Raises:
        HTTPException 401 — if the token is invalid, expired, or malformed.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token is invalid or has expired. Please log in again.",
        headers={"WWW-Authenticate": "Bearer"},   # RFC 6750 — tells client to use Bearer scheme
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        # "sub" (subject) holds the user_id we embedded at token creation
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception

        return payload   # contains sub, email, exp

    except JWTError:
        # Covers: signature mismatch, expiry, malformed token
        raise credentials_exception

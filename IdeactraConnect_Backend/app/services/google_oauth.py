# =============================================================================
# services/google_oauth.py
# Authlib OAuth client registration for Google.
# =============================================================================

from authlib.integrations.starlette_client import OAuth
from dotenv import load_dotenv
import os
import logging

logger = logging.getLogger(__name__)
load_dotenv()

client_id = os.getenv("GOOGLE_CLIENT_ID")
client_secret = os.getenv("GOOGLE_CLIENT_SECRET")

if not client_id or not client_secret:
    logger.error(
        "CRITICAL: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing from environment!"
    )
    raise RuntimeError(
        "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables must be set."
    )
else:
    logger.info(
        f"Google OAuth config loaded. Client ID: {client_id[:6]}... (truncated)"
    )

oauth = OAuth()

oauth.register(
    name="google",
    client_id=client_id,
    client_secret=client_secret,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={
        "scope": "openid email profile",
    },
)

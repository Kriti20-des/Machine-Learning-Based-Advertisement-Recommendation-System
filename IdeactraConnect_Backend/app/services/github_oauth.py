# =============================================================================
# services/github_oauth.py
# Authlib OAuth client registration for GitHub.
#
# Key fixes applied:
#   1. Added `access_token_params` with Accept: application/json header.
#      Without this, GitHub returns URL-encoded form data which Authlib
#      fails to parse, causing "Failed to retrieve access token."
#   2. Set token_endpoint_auth_method to "client_secret_post" so that
#      credentials are sent in the POST body (GitHub's requirement).
# =============================================================================

from authlib.integrations.starlette_client import OAuth
from dotenv import load_dotenv
import os
import logging

logger = logging.getLogger(__name__)
load_dotenv()

client_id = os.getenv("GITHUB_CLIENT_ID")
client_secret = os.getenv("GITHUB_CLIENT_SECRET")

if not client_id or not client_secret:
    logger.error(
        "CRITICAL: GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET is missing from environment!"
    )
    raise RuntimeError(
        "GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET environment variables must be set."
    )
else:
    logger.info(
        f"GitHub OAuth config loaded. Client ID: {client_id[:6]}... (truncated)"
    )

oauth = OAuth()

oauth.register(
    name="github",
    client_id=client_id,
    client_secret=client_secret,
    access_token_url="https://github.com/login/oauth/access_token",
    access_token_params={
        # GitHub defaults to returning URL-encoded data.
        # This header forces JSON so Authlib can parse the token response.
        "Accept": "application/json",
    },
    authorize_url="https://github.com/login/oauth/authorize",
    authorize_params=None,
    api_base_url="https://api.github.com/",
    client_kwargs={
        "scope": "user:email",
        # Send client credentials in POST body (required by GitHub)
        "token_endpoint_auth_method": "client_secret_post",
    },
)
# =============================================================================
# routes/auth.py
# Authentication routes — kept intentionally thin.
# All business logic is delegated to services/auth_service.py.
#
# Endpoints:
#   POST /auth/register             → Create a new user account
#   POST /auth/login                → Authenticate and receive a JWT
#   GET  /auth/me                   → Return the logged-in user's profile (protected)
#   POST /auth/update-email         → Update user primary email address (protected)
#   POST /auth/update-phone         → Update user phone number (protected)
#   POST /auth/change-password      → Update password for logged-in user (protected)
#   POST /auth/forgot-password      → Request a password reset email
#   POST /auth/reset-password       → Reset password using a token
#   GET  /auth/reset-redirect       → HTTPS bridge that redirects into the mobile app
#   GET  /auth/github/login         → Start GitHub OAuth flow
#   GET  /auth/github/callback      → Handle GitHub OAuth callback
#   GET  /auth/google/login         → Start Google OAuth flow
#   GET  /auth/google/callback      → Handle Google OAuth callback
#   GET  /auth/debug/session        → (DEBUG) Inspect current session
# =============================================================================

import os
import traceback
import logging
from urllib.parse import quote

from fastapi import APIRouter, Depends, status, Request, HTTPException
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from starlette.responses import RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.user import (
    RegisterRequest,
    UserRegisterResponse,
    UserLoginRequest,
    TokenResponse,
    UserMeResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    UpdateEmailRequest,
    UpdatePhoneRequest,
)
from app.services import auth_service
from app.services.github_oauth import oauth
from app.services.google_oauth import oauth as google_oauth
from app.utils.jwt import create_access_token
from app.services.subscription_service import get_active_subscription

logger = logging.getLogger(__name__)

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# ---------------------------------------------------------------------------
# Router — all routes share the /auth prefix and "Authentication" Swagger tag
# ---------------------------------------------------------------------------
router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# =============================================================================
# POST /auth/register
# =============================================================================
@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
    description="Creates the user account directly, returning a success message.",
)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
) -> dict:
    """
    Registers a new user record in PostgreSQL directly and returns a success message.
    """
    logger.info(f"LOCAL SIGNUP: Attempting registration for email: {payload.email}")
    try:
        auth_service.register_user(payload=payload, db=db)
        logger.info(f"LOCAL SIGNUP: Signup successful for email: {payload.email}")
        return {"message": "User registered successfully."}
    except Exception as exc:
        logger.error(f"LOCAL SIGNUP: Signup failed for email: {payload.email}. Error: {exc}")
        raise exc


# =============================================================================
# POST /auth/login
# =============================================================================
@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Login and receive JWT",
    description=(
        "Authenticates the user with email + password. "
        "On success, returns a signed JWT access token valid for 24 hours. "
        "Use this token as: **Authorization: Bearer <token>** on protected routes."
    ),
)
def login(
    payload: UserLoginRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """
    Login flow:
      1. Validate email + password format (Pydantic).
      2. Look up user in DB by email.
      3. Verify bcrypt password hash.
      4. Generate and return a signed JWT.

    Raises:
        422 — validation errors (bad email format, missing fields).
        401 — invalid email or password (intentionally generic).
    """
    logger.info(f"LOCAL LOGIN: Attempting login for email: {payload.email}")
    try:
        token_data = auth_service.login_user(payload=payload, db=db)
        logger.info(f"LOCAL LOGIN: Login successful for email: {payload.email}")
        return token_data
    except Exception as exc:
        logger.warning(f"LOCAL LOGIN: Login failed for email: {payload.email}. Error: {exc}")
        raise exc
    
    
# /auth/token  

@router.post(
    "/token",
    response_model=TokenResponse,
    include_in_schema=False,
)
def login_for_swagger(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
) -> TokenResponse:

    payload = UserLoginRequest(
        email=form_data.username,
        password=form_data.password,
    )

    return auth_service.login_user(payload=payload, db=db)    


# =============================================================================
# GET /auth/me   — Protected Route
# =============================================================================
@router.get(
    "/me",
    response_model=UserMeResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current logged-in user",
    description=(
        "Returns the profile of the currently authenticated user. "
        "Requires a valid Bearer token in the Authorization header."
    ),
)
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserMeResponse:

    subscription = get_active_subscription(db, current_user.id)

    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "username": current_user.username,
        "provider": current_user.provider,
        "profile_picture": current_user.profile_picture,
        "is_profile_completed": current_user.is_profile_completed,
        "role": current_user.role,
        "created_at": current_user.created_at,
        "has_active_subscription": subscription is not None,
        "subscription_type": subscription.plan_name if subscription else None,
    }


# =============================================================================
# POST /auth/update-email — Protected Route
# =============================================================================
@router.post(
    "/update-email",
    status_code=status.HTTP_200_OK,
    summary="Update user primary email address",
    description="Updates the primary email address for the logged-in user after checking uniqueness.",
)
def update_email(
    payload: UpdateEmailRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    logger.info(f"UPDATE EMAIL: User id={current_user.id} requesting email change to {payload.email}")
    result = auth_service.update_user_email(current_user=current_user, payload=payload, db=db)
    return result


# =============================================================================
# POST /auth/update-phone — Protected Route
# =============================================================================
@router.post(
    "/update-phone",
    status_code=status.HTTP_200_OK,
    summary="Update user phone number",
    description="Updates the contact phone number for the logged-in user.",
)
def update_phone(
    payload: UpdatePhoneRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    logger.info(f"UPDATE PHONE: User id={current_user.id} requesting phone update")
    result = auth_service.update_user_phone(current_user=current_user, payload=payload, db=db)
    return result


# =============================================================================
# POST /auth/change-password — Protected Route
# =============================================================================
@router.post(
    "/change-password",
    status_code=status.HTTP_200_OK,
    summary="Change password for authenticated user",
    description="Verifies the user's current password and updates it to the new password.",
)
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    logger.info(f"CHANGE PASSWORD: User {current_user.email} (id={current_user.id}) attempting password update")
    result = auth_service.change_password(current_user=current_user, payload=payload, db=db)
    return result


# =============================================================================
# POST /auth/forgot-password
# =============================================================================
@router.post(
    "/forgot-password",
    status_code=status.HTTP_200_OK,
    summary="Request a password reset email",
    description="Sends a password reset link to the user's email if an account exists.",
)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
) -> dict:
    logger.info(f"FORGOT PASSWORD: Request for email: {payload.email}")
    result = auth_service.forgot_password(payload=payload, db=db)
    return result


# =============================================================================
# POST /auth/reset-password
# =============================================================================
@router.post(
    "/reset-password",
    status_code=status.HTTP_200_OK,
    summary="Reset password using a token",
    description="Validates the reset token and updates the user's password.",
)
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
) -> dict:
    logger.info("RESET PASSWORD: Attempting reset")
    result = auth_service.reset_password(payload=payload, db=db)
    return result


# =============================================================================
# GET /auth/reset-redirect
# HTTPS bridge page — Gmail/email clients won't linkify custom schemes
# (like ideactraconnect://) directly, so this real https:// link opens
# first, then auto-redirects into the app via the deep link.
#
# `token` is escaped with urllib.parse.quote() before being embedded in
# the deep link / HTML to prevent XSS via a crafted `token` query param.
# =============================================================================
@router.get("/reset-redirect", include_in_schema=False)
def reset_redirect(token: str):
    safe_token = quote(token)
    deep_link = f"ideactraconnect://reset-password?token={safe_token}"
    html = f"""
    <!DOCTYPE html>
    <html>
      <head>
        <meta http-equiv="refresh" content="0;url={deep_link}">
      </head>
      <body style="font-family: sans-serif; text-align: center; padding-top: 60px;">
        <p>Opening IdeactraConnect app...</p>
        <p>If nothing happens, <a href="{deep_link}">tap here</a>.</p>
      </body>
    </html>
    """
    return HTMLResponse(content=html)


# =============================================================================
# GET /auth/github/login
# Redirects the browser to GitHub's authorization page.
# =============================================================================
@router.get("/github/login", name="github_login", summary="Start GitHub OAuth flow")
async def github_login(request: Request):
    """
    Generates the GitHub OAuth authorization URL and redirects the user.
    The redirect_uri sent to GitHub MUST exactly match the one registered
    in your GitHub OAuth App settings.
    """
    logger.info("GITHUB OAUTH: Initiating login flow")

    redirect_uri = os.getenv("GITHUB_REDIRECT_URI")
    if not redirect_uri:
        derived_uri = str(request.url_for("github_callback"))
        if derived_uri.startswith("http://") and (os.getenv("ENV") == "production" or ("localhost" not in derived_uri and "127.0.0.1" not in derived_uri)):
            derived_uri = "https://" + derived_uri[7:]
        redirect_uri = derived_uri

    logger.info(f"GITHUB OAUTH: redirect_uri = {redirect_uri}")
    logger.info(f"GITHUB OAUTH: Session before authorize_redirect = {dict(request.session)}")

    try:
        response = await oauth.github.authorize_redirect(request, redirect_uri)
        logger.info("GITHUB OAUTH: authorize_redirect successful, redirecting user to GitHub.")
        return response
    except Exception as exc:
        logger.error("GITHUB OAUTH: Failed to generate authorize_redirect:")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to initiate OAuth flow: {exc}",
        )


# =============================================================================
# GET /auth/github/callback
# GitHub redirects here after the user authorizes (or denies) the app.
# =============================================================================
@router.get("/github/callback", name="github_callback", summary="GitHub OAuth callback")
async def github_callback(request: Request):
    """
    Full OAuth callback flow:
      1. Receive authorization code + state from GitHub
      2. Exchange code for access token
      3. Fetch GitHub user profile
      4. Fetch GitHub user email
      5. Upsert user in the database
      6. Generate JWT
      7. Redirect to frontend with token
    """
    logger.info("GITHUB OAUTH: Callback received from GitHub")
    logger.info(f"GITHUB OAUTH: Full callback URL  = {request.url}")
    logger.info(f"GITHUB OAUTH: Query params       = {dict(request.query_params)}")
    logger.info(f"GITHUB OAUTH: Cookies            = {dict(request.cookies)}")
    logger.info(f"GITHUB OAUTH: Session contents   = {dict(request.session)}")

    error = request.query_params.get("error")
    error_description = request.query_params.get("error_description", "")
    if error:
        logger.error(f"GITHUB OAUTH: GitHub returned an error: {error} — {error_description}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"GitHub OAuth error: {error}. {error_description}",
        )

    code = request.query_params.get("code")
    state = request.query_params.get("state")
    logger.info(f"GITHUB OAUTH: code  = {code[:10] + '...' if code else None}")
    logger.info(f"GITHUB OAUTH: state = {state}")

    try:
        logger.info("GITHUB OAUTH: Attempting to exchange code for access token...")
        token = await oauth.github.authorize_access_token(request)
        logger.info(f"GITHUB OAUTH: Token exchange SUCCESS. Token type: {token.get('token_type')}")
        logger.info(f"GITHUB OAUTH: Token keys present: {list(token.keys())}")
    except Exception as exc:
        logger.error("GITHUB OAUTH: Token exchange FAILED:")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Failed to retrieve access token from GitHub. "
                f"Error: {exc}. "
                f"Check that GITHUB_REDIRECT_URI in .env exactly matches "
                f"the callback URL set in your GitHub OAuth App settings."
            ),
        )

    if not token:
        logger.error("GITHUB OAUTH: Token exchange returned empty/None token.")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=oauth_failed")

    try:
        logger.info("GITHUB OAUTH: Fetching user profile from GitHub API...")
        resp = await oauth.github.get("user", token=token)
        resp.raise_for_status()
        github_user = resp.json()
        logger.info(f"GITHUB OAUTH: Profile fetched. Login: {github_user.get('login')}")
        logger.info(f"GITHUB OAUTH: Profile email field: {github_user.get('email')}")
    except Exception as exc:
        logger.error("GITHUB OAUTH: Failed to fetch user profile:")
        logger.error(traceback.format_exc())
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=github_profile_failed")

    github_email = github_user.get("email")
    if not github_email:
        logger.info("GITHUB OAUTH: Email not on profile, fetching from /user/emails...")
        try:
            emails_resp = await oauth.github.get("user/emails", token=token)
            emails_resp.raise_for_status()
            emails_data = emails_resp.json()
            logger.info(f"GITHUB OAUTH: Emails endpoint returned: {emails_data}")

            for entry in emails_data:
                if entry.get("primary") and entry.get("verified"):
                    github_email = entry.get("email")
                    break
            if not github_email:
                for entry in emails_data:
                    if entry.get("verified"):
                        github_email = entry.get("email")
                        break
        except Exception as exc:
            logger.warning(f"GITHUB OAUTH: Could not fetch emails: {exc}")

    if not github_email:
        github_email = f"{github_user.get('login')}@users.noreply.github.com"
        logger.warning(f"GITHUB OAUTH: Using placeholder email: {github_email}")

    github_name   = github_user.get("name") or github_user.get("login", "GitHub User")
    github_id     = str(github_user.get("id"))
    avatar_url    = github_user.get("avatar_url")

    logger.info(f"GITHUB OAUTH: Final user info — name={github_name}, email={github_email}, id={github_id}")

    db: Session = next(get_db())
    try:
        user = (
            db.query(User)
            .filter(User.provider == "github", User.provider_id == github_id)
            .first()
        )
        if not user:
            user = db.query(User).filter(User.email == github_email).first()

        if user:
            user.profile_picture = avatar_url
            user.provider        = "github"
            user.provider_id     = github_id
            db.commit()
            db.refresh(user)
            logger.info(f"GITHUB OAUTH: Existing user logged in: {user.email} (id={user.id})")
        else:
            user = User(
                full_name       = github_name,
                email           = github_email,
                password_hash   = None,
                provider        = "github",
                provider_id     = github_id,
                profile_picture = avatar_url,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            logger.info(f"GITHUB OAUTH: New user created: {user.email} (id={user.id})")

    except Exception as exc:
        db.rollback()
        logger.error("GITHUB OAUTH: Database error during user upsert:")
        logger.error(traceback.format_exc())
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=db_error")
    finally:
        db.close()

    jwt_token = create_access_token(data={"sub": str(user.id), "email": user.email})
    logger.info(f"GITHUB OAUTH: JWT issued for {user.email}")

    redirect_target = f"{FRONTEND_URL}/auth/callback?token={jwt_token}"
    logger.info(f"GITHUB OAUTH: Redirecting to frontend: {redirect_target[:80]}...")
    return RedirectResponse(url=redirect_target)


# =============================================================================
# GET /auth/google/login
# Redirects the browser to Google's authorization page.
# =============================================================================
@router.get("/google/login", name="google_login", summary="Start Google OAuth flow")
async def google_login(request: Request):
    """
    Generates the Google OAuth authorization URL and redirects the user.
    """
    logger.info("GOOGLE OAUTH: Initiating login flow")

    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI")
    if not redirect_uri:
        derived_uri = str(request.url_for("google_callback"))
        if derived_uri.startswith("http://") and (os.getenv("ENV") == "production" or ("localhost" not in derived_uri and "127.0.0.1" not in derived_uri)):
            derived_uri = "https://" + derived_uri[7:]
        redirect_uri = derived_uri

    logger.info(f"GOOGLE OAUTH: redirect_uri = {redirect_uri}")
    logger.info(f"GOOGLE OAUTH: Session before authorize_redirect = {dict(request.session)}")

    try:
        response = await google_oauth.google.authorize_redirect(request, redirect_uri)
        logger.info("GOOGLE OAUTH: authorize_redirect successful, redirecting user to Google.")
        return response
    except Exception as exc:
        logger.error("GOOGLE OAUTH: Failed to generate authorize_redirect:")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to initiate Google OAuth flow: {exc}",
        )


# =============================================================================
# GET /auth/google/callback
# Google redirects here after the user authorizes (or denies) the app.
# =============================================================================
@router.get("/google/callback", name="google_callback", summary="Google OAuth callback")
async def google_callback(request: Request):
    """
    Full OAuth callback flow for Google:
      1. Receive authorization code + state from Google.
      2. Exchange code for access token.
      3. Fetch user profile from Google.
      4. Upsert user in the database.
      5. Generate JWT.
      6. Redirect to frontend with token.
    """
    logger.info("GOOGLE OAUTH: Callback received from Google")
    logger.info(f"GOOGLE OAUTH: Full callback URL  = {request.url}")
    logger.info(f"GOOGLE OAUTH: Query params       = {dict(request.query_params)}")
    logger.info(f"GOOGLE OAUTH: Cookies            = {dict(request.cookies)}")
    logger.info(f"GOOGLE OAUTH: Session contents   = {dict(request.session)}")

    error = request.query_params.get("error")
    error_description = request.query_params.get("error_description", "")
    if error:
        logger.error(f"GOOGLE OAUTH: Google returned an error: {error} — {error_description}")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=oauth_cancelled&detail={error}")

    code = request.query_params.get("code")
    state = request.query_params.get("state")
    logger.info(f"GOOGLE OAUTH: code  = {code[:10] + '...' if code else None}")
    logger.info(f"GOOGLE OAUTH: state = {state}")

    if not code:
        logger.error("GOOGLE OAUTH: Missing authorization code in callback.")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=missing_code")

    try:
        logger.info("GOOGLE OAUTH: Attempting to exchange code for access token...")
        token = await google_oauth.google.authorize_access_token(request)
        logger.info(f"GOOGLE OAUTH: Token exchange SUCCESS. Token type: {token.get('token_type')}")
        logger.info(f"GOOGLE OAUTH: Token keys present: {list(token.keys())}")
    except Exception as exc:
        logger.error("GOOGLE OAUTH: Token exchange FAILED:")
        logger.error(traceback.format_exc())
        return RedirectResponse(
            url=(
                f"{FRONTEND_URL}/login?error=token_exchange_failed"
                f"&detail={str(exc)}"
            )
        )

    if not token:
        logger.error("GOOGLE OAUTH: Token exchange returned empty/None token.")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=oauth_failed")

    try:
        logger.info("GOOGLE OAUTH: Fetching user profile...")
        userinfo = token.get("userinfo")
        if not userinfo:
            logger.info("GOOGLE OAUTH: userinfo not in token, fetching from userinfo endpoint...")
            resp = await google_oauth.google.get("https://www.googleapis.com/oauth2/v3/userinfo", token=token)
            resp.raise_for_status()
            userinfo = resp.json()

        logger.info(f"GOOGLE OAUTH: User profile fetched. Keys: {list(userinfo.keys())}")
    except Exception as exc:
        logger.error("GOOGLE OAUTH: Failed to fetch Google user profile:")
        logger.error(traceback.format_exc())
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=google_profile_failed")

    google_email = userinfo.get("email")
    if not google_email:
        logger.error("GOOGLE OAUTH: Profile is missing email.")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=missing_email")

    google_id = userinfo.get("sub") or userinfo.get("id")
    if not google_id:
        logger.error("GOOGLE OAUTH: Profile is missing Google ID (sub).")
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=missing_provider_id")

    google_name = userinfo.get("name") or f"Google User {google_id[:8]}"
    avatar_url = userinfo.get("picture")

    logger.info(f"GOOGLE OAUTH: Extracted user info — name={google_name}, email={google_email}, id={google_id}")

    db: Session = next(get_db())
    try:
        user = (
            db.query(User)
            .filter(User.provider == "google", User.provider_id == google_id)
            .first()
        )
        if not user:
            user = db.query(User).filter(User.email == google_email).first()

        if user:
            user.profile_picture = avatar_url or user.profile_picture
            user.provider = "google"
            user.provider_id = google_id
            db.commit()
            db.refresh(user)
            logger.info(f"GOOGLE OAUTH: Existing user logged in/updated: {user.email} (id={user.id})")
        else:
            user = User(
                full_name=google_name,
                email=google_email,
                password_hash=None,
                provider="google",
                provider_id=google_id,
                profile_picture=avatar_url,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            logger.info(f"GOOGLE OAUTH: New user created via Google: {user.email} (id={user.id})")

    except Exception as exc:
        db.rollback()
        logger.error("GOOGLE OAUTH: Database error during user upsert:")
        logger.error(traceback.format_exc())
        return RedirectResponse(url=f"{FRONTEND_URL}/login?error=db_error")
    finally:
        db.close()

    jwt_token = create_access_token(data={"sub": str(user.id), "email": user.email})
    logger.info(f"GOOGLE OAUTH: JWT issued for {user.email}")

    redirect_target = f"{FRONTEND_URL}/auth/callback?token={jwt_token}"
    logger.info(f"GOOGLE OAUTH: Redirecting to frontend: {redirect_target[:80]}...")
    return RedirectResponse(url=redirect_target)


# =============================================================================
# GET /auth/debug/session  — Temporary debug endpoint
# =============================================================================
@router.get("/debug/session", summary="[DEBUG] Inspect current session state")
async def debug_session(request: Request):
    """
    Returns the current session contents and request cookies.
    REMOVE THIS ENDPOINT IN PRODUCTION.
    """
    if os.getenv("ENV") == "production":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Debug endpoint disabled in production."
        )
    return {
        "session":        dict(request.session),
        "cookies":        dict(request.cookies),
        "headers":        dict(request.headers),
        "github_redirect": os.getenv("GITHUB_REDIRECT_URI"),
        "frontend_url":    os.getenv("FRONTEND_URL"),
        "github_client_id_set": bool(os.getenv("GITHUB_CLIENT_ID")),
        "github_secret_set":    bool(os.getenv("GITHUB_CLIENT_SECRET")),
        "session_secret_set":   bool(os.getenv("SESSION_SECRET")),
        "secret_key_set":       bool(os.getenv("SECRET_KEY")),
    }
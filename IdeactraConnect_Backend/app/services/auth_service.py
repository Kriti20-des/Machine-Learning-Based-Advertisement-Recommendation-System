# =============================================================================
# services/auth_service.py
# Business logic layer for ALL authentication flows.
# Routes stay thin — every DB operation and decision lives here.
# =============================================================================

import os
import secrets
from datetime import datetime, timedelta

from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user import User
from app.schemas.user import (
    RegisterRequest,
    UserLoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    UpdateEmailRequest,
    UpdatePhoneRequest,
)
from app.utils.hashing import hash_password, verify_password
from app.utils.jwt import create_access_token
from app.utils.email_service import send_email


import logging

logger = logging.getLogger(__name__)

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")
RESET_TOKEN_EXPIRY_MINUTES = 30

# =============================================================================
# ── REGISTRATION ──────────────────────────────────────────────────────────────
# =============================================================================

def register_user(payload: RegisterRequest, db: Session) -> User:
    """
    Handles the full registration flow:
      1. Check whether the e-mail is already taken.
      2. Hash the plain-text password with bcrypt.
      3. Persist the new user record to PostgreSQL.
      4. Return the newly created ORM object.

    Raises:
        HTTPException 409 — if the e-mail already exists in the database.
    """
    logger.info(f"REGISTRATION SERVICE: Attempting to register email: {payload.email}")

    existing_user = db.query(User).filter(User.email == payload.email).first()

    if existing_user:
        logger.warning(f"REGISTRATION SERVICE: Email already exists: {payload.email}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists."
        )

    hashed_pw = hash_password(payload.password)
    logger.info("REGISTRATION SERVICE: Password hashed successfully")

    new_user = User(
        full_name=payload.full_name,
        email=payload.email,
        password_hash=hashed_pw,
        provider="local",
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    logger.info(f"REGISTRATION SERVICE: User registered successfully (id={new_user.id})")

    return new_user


# =============================================================================
# ── LOGIN ─────────────────────────────────────────────────────────────────────
# =============================================================================

def login_user(payload: UserLoginRequest, db: Session) -> dict:
    """
    Handles the full login flow:
      1. Look up the user by e-mail.
      2. Verify the supplied password against the stored bcrypt hash.
      3. Generate a signed JWT access token containing user_id and email.
      4. Return the token and its type.

    Raises:
        HTTPException 401 — if credentials are invalid (either reason).
    """
    logger.info(f"LOGIN SERVICE: Searching database for email: {payload.email}")

    user = db.query(User).filter(User.email == payload.email).first()
    if user:
        logger.info(f"LOGIN SERVICE: User found. ID: {user.id}, Provider: {user.provider}, HasPasswordHash: {user.password_hash is not None}")
    else:
        logger.info("LOGIN SERVICE: No user found with this email.")

    dummy_hash = "$2b$12$KIXJq8v6TnHDOhMh5yNH8eBZP6Un0e8BLqKqfG3oqPJmfkdwbRhGy"

    password_is_valid = False
    try:
        password_is_valid = verify_password(
            payload.password,
            user.password_hash if user and user.password_hash else dummy_hash,
        )
        logger.info(f"LOGIN SERVICE: Password verification check completed. Valid: {password_is_valid}")
    except Exception as exc:
        logger.error(f"LOGIN SERVICE: Password verification failed with exception: {exc}")

    if not user or not password_is_valid:
        logger.warning(f"LOGIN SERVICE: Authentication failed for email: {payload.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token_data = {
        "sub": str(user.id),
        "email": user.email,
    }

    access_token = create_access_token(data=token_data)
    logger.info(f"LOGIN SERVICE: JWT successfully created for user: {user.email}")

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


# =============================================================================
# ── GET CURRENT USER (for /auth/me) ──────────────────────────────────────────
# =============================================================================

def get_user_by_id(user_id: int, db: Session) -> User:
    """
    Fetches a user from the database by their primary key.
    Used by the /auth/me protected endpoint after the token is verified.

    Raises:
        HTTPException 404 — if the user no longer exists.
    """
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found.",
        )

    return user


# =============================================================================
# ── UPDATE EMAIL (Protected) ──────────────────────────────────────────────────
# =============================================================================

def update_user_email(current_user: User, payload: UpdateEmailRequest, db: Session) -> dict:
    """
    Updates the primary email address after ensuring uniqueness.
    """
    new_email = payload.email.strip().lower()
    logger.info(f"UPDATE EMAIL SERVICE: User id={current_user.id} changing email to {new_email}")

    if new_email == current_user.email:
        return {"message": "Email address is unchanged.", "email": current_user.email}

    existing_user = db.query(User).filter(User.email == new_email).first()
    if existing_user:
        logger.warning(f"UPDATE EMAIL SERVICE: Email {new_email} already taken.")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This email address is already in use by another account."
        )

    current_user.email = new_email
    db.commit()
    db.refresh(current_user)

    logger.info(f"UPDATE EMAIL SERVICE: Email updated successfully for user id={current_user.id}")
    return {"message": "Email address updated successfully.", "email": current_user.email}


# =============================================================================
# ── UPDATE PHONE (Protected) ──────────────────────────────────────────────────
# =============================================================================

def update_user_phone(current_user: User, payload: UpdatePhoneRequest, db: Session) -> dict:
    """
    Updates the user's phone number in PostgreSQL.
    """
    new_phone = payload.phone.strip()
    logger.info(f"UPDATE PHONE SERVICE: User id={current_user.id} updating phone number")

    current_user.phone = new_phone
    db.commit()
    db.refresh(current_user)

    logger.info(f"UPDATE PHONE SERVICE: Phone updated successfully for user id={current_user.id}")
    return {"message": "Phone number updated successfully.", "phone": current_user.phone}


# =============================================================================
# ── CHANGE PASSWORD (Protected) ──────────────────────────────────────────────
# =============================================================================

def change_password(current_user: User, payload: ChangePasswordRequest, db: Session) -> dict:
    """
    Handles authenticated password change:
      1. Verify current_password against stored hash.
      2. Hash and update new_password.
      3. Commit changes to PostgreSQL.

    Raises:
        HTTPException 400 — if current password verification fails or account has no password set.
    """
    logger.info(f"CHANGE PASSWORD SERVICE: Processing request for user id={current_user.id}")

    # FIXED: Security vulnerability where OAuth users with no password_hash could overwrite/set passwords without verification
    if not current_user.password_hash:
        logger.warning(f"CHANGE PASSWORD SERVICE: Attempted password change on OAuth account without password for user id={current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account uses social login and does not have a local password set. Please use password reset if you wish to set one.",
        )

    if not verify_password(payload.current_password, current_user.password_hash):
        logger.warning(f"CHANGE PASSWORD SERVICE: Incorrect current password for user id={current_user.id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your current password is incorrect.",
        )

    current_user.password_hash = hash_password(payload.new_password)
    db.commit()

    logger.info(f"CHANGE PASSWORD SERVICE: Password updated successfully for user id={current_user.id}")
    return {"message": "Password changed successfully."}


# =============================================================================
# ── FORGOT PASSWORD ───────────────────────────────────────────────────────────
# =============================================================================

def forgot_password(payload: ForgotPasswordRequest, db: Session) -> dict:
    """
    Handles the forgot-password request:
      1. Look up user by email.
      2. If found, generate a secure random token + expiry, save to DB.
      3. Send a reset email containing a link with the token.

    Security note:
        Always returns the SAME generic response whether or not the email
        exists, to prevent user enumeration attacks. The plain-text reset
        token is never written to logs — only sent via the email itself.
    """
    logger.info(f"FORGOT PASSWORD SERVICE: Request for email: {payload.email}")

    user = db.query(User).filter(User.email == payload.email).first()

    if user:
        token = secrets.token_urlsafe(32)
        user.reset_token = token
        user.reset_token_expires_at = datetime.utcnow() + timedelta(minutes=RESET_TOKEN_EXPIRY_MINUTES)
        db.commit()

        # Email links must use a real https:// URL — email clients like Gmail
        # won't linkify custom app schemes (ideactraconnect://). This hits
        # our own backend, which then redirects into the app via deep link.
        reset_link = f"{BASE_URL}/auth/reset-redirect?token={token}"
        logger.info(f"FORGOT PASSWORD SERVICE: Reset link generated for user id={user.id} (token omitted from logs)")

        html_body = f"""
        <p>Hi {user.full_name},</p>
        <p>We received a request to reset your IdeactraConnect password. Click the link below to reset it:</p>
        <p><a href="{reset_link}">Reset your password</a></p>
        <p>This link expires in {RESET_TOKEN_EXPIRY_MINUTES} minutes. If you didn't request this, you can safely ignore this email.</p>
        """

        send_email(
            to_email=user.email,
            subject="Reset your IdeactraConnect password",
            html_body=html_body,
        )
        logger.info(f"FORGOT PASSWORD SERVICE: Reset email dispatched to {user.email}")
    else:
        logger.info(f"FORGOT PASSWORD SERVICE: No user found for {payload.email} (generic response still returned)")

    return {"message": "If an account with that email exists, a password reset link has been sent."}


# =============================================================================
# ── RESET PASSWORD ────────────────────────────────────────────────────────────
# =============================================================================

def reset_password(payload: ResetPasswordRequest, db: Session) -> dict:
    """
    Handles the actual password reset:
      1. Look up user by reset_token.
      2. Validate token hasn't expired.
      3. Hash and save the new password.
      4. Clear the reset token so it can't be reused.

    Raises:
        HTTPException 400 — if token is invalid or expired.
    """
    logger.info("RESET PASSWORD SERVICE: Attempting password reset")

    user = db.query(User).filter(User.reset_token == payload.token).first()

    if not user or not user.reset_token_expires_at or user.reset_token_expires_at < datetime.utcnow():
        logger.warning("RESET PASSWORD SERVICE: Invalid or expired token")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This password reset link is invalid or has expired. Please request a new one.",
        )

    user.password_hash = hash_password(payload.new_password)
    user.reset_token = None
    user.reset_token_expires_at = None
    db.commit()

    logger.info(f"RESET PASSWORD SERVICE: Password successfully reset for {user.email}")
    return {"message": "Your password has been reset successfully. You can now log in."}

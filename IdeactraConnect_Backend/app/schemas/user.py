import re
from pydantic import BaseModel, field_validator, EmailStr
from datetime import datetime
from typing import Optional

EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


# =============================================================================
# ── REGISTRATION SCHEMAS ─────────────────────────────────────────────────────
# =============================================================================

class RegisterRequest(BaseModel):
    """
    Validates the incoming JSON body for POST /auth/register.
    All three fields are mandatory for a local-provider registration.
    """

    full_name: str
    email: EmailStr
    password: str

    @field_validator("full_name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        """Reject empty strings or whitespace-only names."""
        stripped = value.strip()
        if not stripped:
            raise ValueError("Full name is required and cannot be blank.")
        return stripped

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        """Enforce strict password rules: min 8, max 64, upper, lower, digit, and special char."""
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if len(value) > 64:
            raise ValueError("Password must be at most 64 characters long.")

        has_upper = any(c.isupper() for c in value)
        has_lower = any(c.islower() for c in value)
        has_digit = any(c.isdigit() for c in value)
        special_chars = set("!@#$%^&*(),.?\":{}|<>-_=+[]\\';`,./~`")
        has_special = any(c in special_chars for c in value)

        if not (has_upper and has_lower and has_digit and has_special):
            raise ValueError("Password must contain uppercase, lowercase, number and special character")
        return value


class UserRegisterResponse(BaseModel):
    """
    Shapes the JSON response after successful signup.
    Sensitive fields like password_hash are intentionally excluded.
    """

    id: int
    full_name: str
    email: str
    provider: str
    profile_picture: Optional[str]
    created_at: datetime

    # Allow Pydantic to read values directly from SQLAlchemy ORM objects
    model_config = {"from_attributes": True}


# =============================================================================
# ── LOGIN SCHEMAS ─────────────────────────────────────────────────────────────
# =============================================================================

class UserLoginRequest(BaseModel):
    """
    Validates the incoming JSON body for POST /auth/login.
    Intentionally simple — just credentials, nothing else.
    """

    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        """Enforce strict email pattern matching, trimming, and lowercase conversion."""
        email = value.strip().lower()
        if not EMAIL_REGEX.match(email):
            raise ValueError("Invalid email format")
        return email

    @field_validator("password")
    @classmethod
    def validate_password_not_empty(cls, value: str) -> str:
        """Enforce non-empty password."""
        if not value:
            raise ValueError("Password is required and cannot be empty.")
        return value


class TokenResponse(BaseModel):
    """
    Returned to the client after a successful login.
    The client must include this token in every subsequent request as:
        Authorization: Bearer <access_token>
    """

    access_token: str
    token_type: str = "bearer"   # OAuth2 convention — always lowercase "bearer"


# =============================================================================
# ── PROTECTED ROUTE SCHEMAS ───────────────────────────────────────────────────
# =============================================================================

class UserMeResponse(BaseModel):
    """
    Returned by GET /auth/me — the currently authenticated user's profile.
    Password hash is always excluded from API responses.
    """

    id: int
    full_name: str
    email: str
    phone: Optional[str] = None
    username: Optional[str] = None
    provider: str
    profile_picture: Optional[str]
    industry: Optional[str] = None
    verification_status: Optional[str] = "Normal"
    verificationStatus: Optional[str] = "Normal"
    is_profile_completed: bool = False
    role: str
    has_active_subscription: bool
    subscription_type: Optional[str] = None
    created_at: datetime

    # Read values from ORM attributes (SQLAlchemy model)
    model_config = {"from_attributes": True}


# =============================================================================
# ── ACCOUNT SECURITY SCHEMAS ──────────────────────────────────────────────────
# =============================================================================

class UpdateEmailRequest(BaseModel):
    """Validates incoming payload for POST /auth/update-email."""
    email: EmailStr


class UpdatePhoneRequest(BaseModel):
    """Validates incoming payload for POST /auth/update-phone."""
    phone: str

    @field_validator("phone")
    @classmethod
    def validate_phone_not_empty(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Phone number cannot be blank.")
        return stripped


class ChangePasswordRequest(BaseModel):
    """Validates the incoming JSON body for POST /auth/change-password."""

    current_password: str
    new_password: str

    @field_validator("current_password")
    @classmethod
    def validate_current_password(cls, value: str) -> str:
        if not value:
            raise ValueError("Current password is required.")
        return value

    @field_validator("new_password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        """Same strength rules as registration — keep consistent."""
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if len(value) > 64:
            raise ValueError("Password must be at most 64 characters long.")

        has_upper = any(c.isupper() for c in value)
        has_lower = any(c.islower() for c in value)
        has_digit = any(c.isdigit() for c in value)
        special_chars = set("!@#$%^&*(),.?\":{}|<>-_=+[]\\';`,./~`")
        has_special = any(c in special_chars for c in value)

        if not (has_upper and has_lower and has_digit and has_special):
            raise ValueError("Password must contain uppercase, lowercase, number and special character")
        return value


class ForgotPasswordRequest(BaseModel):
    """Validates the incoming JSON body for POST /auth/forgot-password."""

    email: EmailStr


class ResetPasswordRequest(BaseModel):
    """Validates the incoming JSON body for POST /auth/reset-password."""

    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        """Same strength rules as registration — keep consistent."""
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if len(value) > 64:
            raise ValueError("Password must be at most 64 characters long.")

        has_upper = any(c.isupper() for c in value)
        has_lower = any(c.islower() for c in value)
        has_digit = any(c.isdigit() for c in value)
        special_chars = set("!@#$%^&*(),.?\":{}|<>-_=+[]\\';`,./~`")
        has_special = any(c in special_chars for c in value)

        if not (has_upper and has_lower and has_digit and has_special):
            raise ValueError("Password must contain uppercase, lowercase, number and special character")
        return value
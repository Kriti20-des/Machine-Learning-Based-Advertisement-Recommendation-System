# =============================================================================
# utils/hashing.py
# Password hashing utilities using bcrypt directly.
# passlib 1.7.4 is incompatible with bcrypt >= 4.x, so we call bcrypt natively.
# bcrypt is a one-way hashing function — passwords cannot be reversed.
# =============================================================================

import bcrypt


def hash_password(plain_password: str) -> str:
    """
    Hashes a plain-text password using bcrypt.

    Steps:
      1. Encode the string to bytes (bcrypt works on bytes, not str).
      2. Generate a random salt and hash in one call via bcrypt.hashpw().
      3. Decode the result back to a UTF-8 string for storage in PostgreSQL.

    Args:
        plain_password: The raw password string supplied by the user.

    Returns:
        A bcrypt-hashed string safe to store in the database.
    """
    password_bytes = plain_password.encode("utf-8")
    salt = bcrypt.gensalt()                        # random 16-byte salt, cost factor 12 by default
    hashed_bytes = bcrypt.hashpw(password_bytes, salt)
    return hashed_bytes.decode("utf-8")            # store as plain string in DB column


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifies a plain-text password against a stored bcrypt hash.
    Used during login (not registration).

    Args:
        plain_password:  The raw password the user supplied at login.
        hashed_password: The bcrypt hash stored in the database.

    Returns:
        True if the password matches the hash, False otherwise.
    """
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),
        hashed_password.encode("utf-8"),
    )

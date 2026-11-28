# =============================================================================
# database/deps.py
# FastAPI dependency that yields a database session per request and
# ensures the session is always closed — even if an exception is raised.
# =============================================================================

from typing import Generator
from app.database.db import SessionLocal


def get_db() -> Generator:
    """
    Dependency function injected into route handlers via FastAPI's
    `Depends()` mechanism.

    Yields:
        A SQLAlchemy Session bound to the current request.

    The `finally` block guarantees the session is closed and its
    connection is returned to the pool after the response is sent.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

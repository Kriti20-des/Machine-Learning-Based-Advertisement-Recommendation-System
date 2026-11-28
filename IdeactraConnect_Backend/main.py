# =============================================================================
# main.py  (project root) — Uvicorn entry-point
# Run with:  uvicorn main:app --reload
# =============================================================================

# Re-export the FastAPI app from the app package so uvicorn can find it.
from app.main import app  # noqa: F401
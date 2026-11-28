# =============================================================================
# app/main.py  — Application factory / entry-point
#
# MIDDLEWARE ORDER NOTE:
#   In Starlette/FastAPI, middleware is applied in LIFO (stack) order.
#   The LAST middleware added wraps the OUTERMOST layer of the request.
#   Correct order for OAuth to work:
#     1. add SessionMiddleware first  → innermost (closest to route handlers)
#     2. add CORSMiddleware last      → outermost (handles preflight before session)
#
#   This ensures the session cookie is always available inside the OAuth
#   callback handler, even on cross-origin requests from the frontend.
# =============================================================================
from app.routes import event_routes
import logging
import os

from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)

logger = logging.getLogger(__name__)

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware
from starlette.responses import JSONResponse
from dotenv import load_dotenv

from app.routes import (
    auth,
    profile_routes,
    social_routes,
    post_routes,
    chat_routes,
    connection_routes,
    message_routes,
    notification_routes,
    user_activity_routes,
    ad_prediction_routes,
    job_routes,
    block_routes,
    ad_routes,
    subscription_routes,
    analytics_routes,
    user_routes,
    hire_ai,
)
from fastapi.staticfiles import StaticFiles
from app.database import init_migration

from app.database.db import engine
from app.database.base import Base
from app.models.user import User
from app.models.hire_ai import HireAI

# =============================================================================
# FastAPI application instance
# =============================================================================
app = FastAPI(
    title="IdeactraConnect API",
    description="Backend API for the IdeactraConnect networking platform.",
    version="1.0.0",
    docs_url="/docs",       # Swagger UI  → http://127.0.0.1:8000/docs
    redoc_url="/redoc",     # ReDoc UI    → http://127.0.0.1:8000/redoc
)

@app.on_event("startup")
def create_tables():
    logger.info("Initializing database tables & columns...")

    Base.metadata.create_all(bind=engine)
    
    # Run column migration check for new columns requested
    from sqlalchemy import text
    try:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_status VARCHAR;"))
            logger.info("Column 'verification_status' verified/added.")
            conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS industry VARCHAR;"))
            logger.info("Column 'industry' verified/added.")
    except Exception as e:
        logger.warning(f"Migration check notice: {e}")
        
    init_migration.run_migrations()

# ---------------------------------------------------------------------------
# Session middleware — MUST be added first so it is available to every route
# including the OAuth callback which reads/writes request.session.
# ---------------------------------------------------------------------------
session_secret = os.getenv("SESSION_SECRET")
if not session_secret:
    raise RuntimeError(
        "SESSION_SECRET environment variable is not set. "
        "Please add it to your .env file."
    )

is_production = os.getenv("ENV") == "production"

app.add_middleware(
    SessionMiddleware,
    secret_key=session_secret,
    session_cookie="ideactra_session",   # explicit name avoids collisions
    max_age=14 * 24 * 3600,              # 14 days
    same_site="lax",                     # safe for OAuth redirects
    https_only=is_production,            # set True in production with HTTPS
)

# ---------------------------------------------------------------------------
# Force HTTPS middleware — also the last line of defense for CORS headers on
# unhandled exceptions. This forces request.url.scheme to 'https' when
# running behind Render's/Azure's load balancer/proxy, ensuring correct
# dynamic redirect URIs and secure SameSite cookie generation.
#
# It also catches any exception that escapes the route/dependency layer and
# turns it into a real Response here, rather than letting it propagate.
# This matters because CORSMiddleware never catches exceptions — it only
# adds headers to the ASGI messages of a *normal* response. An unhandled
# exception skips straight past it (and every other middleware) and is only
# caught by Starlette's ServerErrorMiddleware, which is unconditionally
# outside all app.add_middleware()-registered middleware and writes directly
# to the raw ASGI send — so no middleware, including CORS, ever gets to
# touch that response, regardless of registration order. Catching the
# exception here and returning a normal Response keeps it inside the
# middleware stack so CORSMiddleware can add headers to it as usual.
# ---------------------------------------------------------------------------
@app.middleware("http")
async def force_https_middleware(request: Request, call_next):
    if request.headers.get("x-forwarded-proto") == "https":
        request.scope["scheme"] = "https"
    try:
        return await call_next(request)
    except Exception as exc:
        logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
        return JSONResponse(status_code=500, content={"detail": "Internal server error"})

# ---------------------------------------------------------------------------
# CORS middleware — added last so it wraps force_https_middleware, letting
# it handle preflight OPTIONS before anything else runs.
# ---------------------------------------------------------------------------
raw_origins = os.getenv("CORS_ALLOWED_ORIGINS")
origins = [origin.strip() for origin in raw_origins.split(",")] if raw_origins else [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "https://ideactrasocial-frontend.onrender.com",
    "https://ideactraconnect-frontend-dhbcdbeda5hnbhfw.southindia-01.azurewebsites.net",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,   # required so cookies (session) are forwarded
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============================================================================
# Register routers & Static files mount
# =============================================================================
# Mount static uploads directory so images are served at /static/avatars/...
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=UPLOAD_DIR), name="static")

app.include_router(auth.router, prefix="/api")
app.include_router(auth.router)
app.include_router(profile_routes.router)
app.include_router(social_routes.router)
app.include_router(post_routes.router)
app.include_router(chat_routes.router)
app.include_router(connection_routes.router)
app.include_router(message_routes.router)
app.include_router(notification_routes.router)
app.include_router(user_activity_routes.router)
app.include_router(ad_prediction_routes.router)
app.include_router(ad_routes.router)
app.include_router(job_routes.router)
app.include_router(block_routes.router)
app.include_router(event_routes.router)
app.include_router(subscription_routes.router)
app.include_router(analytics_routes.router)
app.include_router(user_routes.router)
app.include_router(hire_ai.router)

# ---------------------------------------------------------------------------
# Global validation error handler — returns {"detail": "Error message"}
# ---------------------------------------------------------------------------
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc: RequestValidationError):
    errors = exc.errors()
    if errors:
        error_msg = errors[0].get("msg", "Validation error")
        # Pydantic prepends "Value error, " to custom ValueError messages
        if error_msg.startswith("Value error, "):
            error_msg = error_msg[len("Value error, "):]
        return JSONResponse(
            status_code=422,
            content={"detail": error_msg}
        )
    return JSONResponse(
        status_code=422,
        content={"detail": "Validation error"}
    )

logger.info("IdeactraConnect API started — all routers registered.")


# =============================================================================
# Health-check root endpoint
# =============================================================================
@app.get("/", tags=["Health"])
def root():
    """Quick health-check — confirms the API is running."""
    logger.info("Root endpoint called.")
    return {"status": "ok", "message": "IdeactraConnect Backend is running 🚀"}


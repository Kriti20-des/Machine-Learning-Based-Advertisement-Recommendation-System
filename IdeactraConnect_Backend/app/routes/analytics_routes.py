from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.analytics import (
    AnalyticsSummary,
    EngagementAnalytics,
    TopPostsResponse,
    OverviewAnalytics,
    ContentAnalytics,
    WeeklyProgress,
    TopDemographics,
)
from app.services import analytics_service

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)

@router.get("/summary", response_model=AnalyticsSummary)
def get_analytics_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return analytics_service.get_user_analytics(user_id=current_user.id, db=db)


@router.get("/top-posts", response_model=TopPostsResponse)
def get_top_posts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return analytics_service.get_top_posts(user_id=current_user.id, db=db)


@router.get("/engagement", response_model=EngagementAnalytics)
def get_engagement_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return analytics_service.get_engagement_analytics(
        user_id=current_user.id,
        db=db
    )


# ── LinkedIn-style endpoints ──────────────────────────────────────────────────

@router.get("/overview", response_model=OverviewAnalytics)
def get_overview(
    days: int = Query(7, ge=1, le=365, description="Number of days to look back"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Track performance 4-grid + week label."""
    return analytics_service.get_overview_analytics(
        user_id=current_user.id,
        db=db,
        days=days,
    )


@router.get("/content", response_model=ContentAnalytics)
def get_content(
    days: int = Query(7, ge=1, le=365, description="Number of days to look back"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Content performance chart data + discovery + engagement breakdown."""
    return analytics_service.get_content_analytics(
        user_id=current_user.id,
        db=db,
        days=days,
    )


@router.get("/weekly-progress", response_model=WeeklyProgress)
def get_weekly_progress(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Posts and comments created this week."""
    return analytics_service.get_weekly_progress(
        user_id=current_user.id,
        db=db,
    )


@router.get("/demographics", response_model=TopDemographics)
def get_demographics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Top demographics of followers — location, seniority, job title, company, industry."""
    return analytics_service.get_top_demographics(
        user_id=current_user.id,
        db=db,
    )

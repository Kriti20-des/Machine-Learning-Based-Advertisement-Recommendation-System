from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models import User, Follow
from app.schemas.profile import (
    UserSearchResponse,
    FollowStatusResponse,
    FollowUserListResponse,
    FollowStatusCheckResponse
)
from app.services import search_service, follow_service

router = APIRouter(
    tags=["Social & Search Features"],
)

# ── SEARCH USERS ──────────────────────────────────────────────────────────────
@router.get("/users/search", response_model=UserSearchResponse, summary="Search users by name, username, skills, company, or location")
def search_for_users(
    q: Optional[str] = Query(None, description="General search query across fields"),
    name: Optional[str] = Query(None, description="Filter by full name"),
    username: Optional[str] = Query(None, description="Filter by username"),
    skills: Optional[str] = Query(None, description="Comma-separated list of skills (returns users with any of these skills)"),
    company: Optional[str] = Query(None, description="Filter by company"),
    location: Optional[str] = Query(None, description="Filter by location"),
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(10, ge=1, le=100, description="Page size"),
    current_user: User = Depends(get_current_user),  # Protected
    db: Session = Depends(get_db)
):
    results, total = search_service.search_users(
        db=db,
        q=q,
        name=name,
        username=username,
        skills=skills,
        company=company,
        location=location,
        page=page,
        size=size,
        current_user_id=current_user.id
    )
    return {
        "results": results,
        "total": total,
        "page": page,
        "size": size
    }

# ── FOLLOW / UNFOLLOW ──────────────────────────────────────────────────────────
@router.post("/follow/{user_id}", response_model=FollowStatusResponse, status_code=status.HTTP_201_CREATED, summary="Follow a user")
async def follow_a_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    status_data = follow_service.follow_user(
        follower_id=current_user.id,
        following_id=user_id,
        db=db
    )
    from app.services import notification_service
    await notification_service.create_notification(
        db=db,
        user_id=user_id,
        sender_id=current_user.id,
        notif_type="follower",
        reference_id=current_user.id,
        content=f"{current_user.full_name} started following you."
    )
    return status_data

@router.delete("/follow/{user_id}", response_model=FollowStatusResponse, summary="Unfollow a user")
def unfollow_a_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    status_data = follow_service.unfollow_user(
        follower_id=current_user.id,
        following_id=user_id,
        db=db
    )
    return status_data

@router.get("/follow/status/{user_id}", response_model=FollowStatusCheckResponse, summary="Get follow status of a user")
def get_follow_status(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.id == user_id:
        return {"is_following": False}
    existing = db.query(Follow).filter(
        Follow.follower_id == current_user.id,
        Follow.following_id == user_id
    ).first()
    return {"is_following": existing is not None}

# ── LIST FOLLOWERS / FOLLOWING ────────────────────────────────────────────────
@router.get("/followers", response_model=List[FollowUserListResponse], summary="List users who follow the logged-in user")
def get_my_followers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    followers = follow_service.get_followers(user_id=current_user.id, db=db)
    return followers

@router.get("/following", response_model=List[FollowUserListResponse], summary="List users followed by the logged-in user")
def get_my_following(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    following = follow_service.get_following(user_id=current_user.id, db=db)
    return following

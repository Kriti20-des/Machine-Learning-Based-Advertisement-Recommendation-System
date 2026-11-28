from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.models.user_activity import UserActivity
from app.schemas.user_activity import UserActivityCreate, UserActivityResponse

router = APIRouter(
    prefix="/activity",
    tags=["User Activity"],
)


@router.post("", response_model=UserActivityResponse, summary="Log a user activity event")
def log_activity(
    activity: UserActivityCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_activity = UserActivity(
        user_id=current_user.id,
        activity_type=activity.activity_type,
        related_post_id=activity.related_post_id,
        category=activity.category
    )
    db.add(new_activity)
    db.commit()
    db.refresh(new_activity)
    return new_activity


@router.get("", response_model=List[UserActivityResponse], summary="Get logged-in user's activity history")
def get_my_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activities = db.query(UserActivity).filter(
        UserActivity.user_id == current_user.id
    ).order_by(UserActivity.created_at.desc()).all()
    return activities
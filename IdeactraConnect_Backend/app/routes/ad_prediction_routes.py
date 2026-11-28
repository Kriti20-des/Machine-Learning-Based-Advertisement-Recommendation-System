from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.models.user_activity import UserActivity

router = APIRouter(
    prefix="/predict-interest",
    tags=["Ad Prediction"],
)


@router.get("/{user_id}", summary="Predict a user's current top interest category")
def predict_interest(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    activities = db.query(UserActivity).filter(
        UserActivity.user_id == user_id
    ).all()

    if not activities:
        return {"user_id": user_id, "predicted_category": "unknown"}

    now = datetime.utcnow()
    category_scores = {}

    for activity in activities:
        if not activity.category:
            continue
        hours_ago = (now - activity.created_at).total_seconds() / 3600
        weight = 1 / (1 + hours_ago)
        category_scores[activity.category] = category_scores.get(activity.category, 0) + weight

    if not category_scores:
        return {"user_id": user_id, "predicted_category": "unknown"}

    predicted_category = max(category_scores, key=category_scores.get)

    return {"user_id": user_id, "predicted_category": predicted_category}
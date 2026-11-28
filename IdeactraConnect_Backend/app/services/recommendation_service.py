from collections import defaultdict
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.ad import Ad
from app.models.post import Post
from app.models.user_activity import UserActivity
from app.services.impression_service import record_impressions
from app.ml.recommendation_model import rank_ads_for_user


# Weight for each activity
ACTIVITY_WEIGHTS = {
    "like": 2,
    "comment": 3,
}


def get_user_interest_scores(user_id: int, db: Session):
    """
    Calculate user interest scores using a JOIN.
    """

    scores = defaultdict(float)

    activities = (
        db.query(UserActivity, Post)
        .join(Post, UserActivity.post_id == Post.id)
        .filter(UserActivity.user_id == user_id)
        .all()
    )

    for activity, post in activities:

        if not post.category:
            continue

        activity_weight = ACTIVITY_WEIGHTS.get(
            activity.activity_type,
            1,
        )

        # Calculate how old the activity is (safe for None and timezone differences)
        created_at = activity.created_at or datetime.utcnow()

        if created_at.tzinfo is not None:
             now = datetime.now(created_at.tzinfo)
        else:
            now = datetime.utcnow()

        hours_ago = max(0, (now - created_at).total_seconds() / 3600)

        # Recent activities get higher weight
        recency_weight = 1 / (1 + hours_ago)


        final_score = activity_weight * recency_weight


        scores[post.category] += final_score

    return scores


def get_ranked_categories(scores):
    """
    Return categories sorted by interest score (highest first).
    """

    return sorted(
        scores,
        key=scores.get,
        reverse=True,
    )
    
    
def get_matching_ads(
    ranked_categories,
    db: Session,
    limit: int,
):
    """
    Return active advertisements matching the ranked categories.
    """

    return (
        db.query(Ad)
        .filter(
            Ad.category.in_(ranked_categories),
            Ad.is_active == True,
        )
        .limit(limit)
        .all()
    )


def get_recommended_ads(
    user_id: int,
    db: Session,
    limit: int = 5,
):
    """
    Return ML-powered personalized advertisements.
    """

    ads = rank_ads_for_user(
        user_id=user_id,
        db=db,
        limit=limit,
    )

    # Fallback for new users or if no ads are ranked
    if not ads:
        ads = (
            db.query(Ad)
            .filter(Ad.is_active == True)
            .limit(limit)
            .all()
        )

    # Record impressions
    record_impressions(
        user_id=user_id,
        ad_ids=[ad.id for ad in ads],
        db=db,
    )

    return ads
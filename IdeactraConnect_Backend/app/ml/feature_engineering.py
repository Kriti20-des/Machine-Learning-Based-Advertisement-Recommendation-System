from collections import Counter
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.ad import Ad
from app.models.ad_click import AdClick
from app.models.ad_impression import AdImpression
from app.models.post import Post
from app.models.user_activity import UserActivity


def build_user_features(user_id: int, db: Session):
    """
    Build ML features describing a user's behaviour.
    """

    activities = (
        db.query(UserActivity, Post)
        .join(Post, UserActivity.post_id == Post.id)
        .filter(UserActivity.user_id == user_id)
        .all()
    )

    activity_counter = Counter()
    category_counter = Counter()

    latest_activity = None

    for activity, post in activities:

        activity_counter[activity.activity_type] += 1

        if post.category:
            category_counter[post.category] += 1

        if (
            latest_activity is None
            or activity.created_at > latest_activity
        ):
            latest_activity = activity.created_at

    impressions = (
        db.query(AdImpression)
        .filter(AdImpression.user_id == user_id)
        .count()
    )

    clicks = (
        db.query(AdClick)
        .filter(AdClick.user_id == user_id)
        .count()
    )

    ctr = (
        clicks / impressions
        if impressions > 0
        else 0
    )

    hours_since_last_activity = 0

    if latest_activity:
        hours_since_last_activity = (
            datetime.utcnow() - latest_activity
        ).total_seconds() / 3600

    features = {

        # Activity
        "total_likes": activity_counter.get("like", 0),
        "total_comments": activity_counter.get("comment", 0),
        "total_activities": len(activities),

        # Advertisement
        "total_impressions": impressions,
        "total_clicks": clicks,
        "ctr": ctr,

        # Recency
        "hours_since_last_activity": hours_since_last_activity,
    }

    # Category interests
    total_categories = sum(category_counter.values())

    for category, count in category_counter.items():

        features[f"{category}_interest"] = (
            count / total_categories
            if total_categories
            else 0
        )

    return features





def build_ad_features(ad_id: int, db: Session):
    """
    Build ML features describing an advertisement.
    """

    ad = (
        db.query(Ad)
        .filter(Ad.id == ad_id)
        .first()
    )

    if not ad:
        return {}

    impressions = (
        db.query(AdImpression)
        .filter(AdImpression.ad_id == ad_id)
        .count()
    )

    clicks = (
        db.query(AdClick)
        .filter(AdClick.ad_id == ad_id)
        .count()
    )

    ctr = clicks / impressions if impressions else 0

    age_hours = (
        datetime.utcnow() - ad.created_at
    ).total_seconds() / 3600

    return {

        "ad_category": ad.category,

        "ad_impressions": impressions,

        "ad_clicks": clicks,

        "ad_ctr": ctr,

        "ad_age_hours": age_hours,

        "ad_is_active": int(ad.is_active),
    }
    
    



def build_pair_features(
    user_id: int,
    ad_id: int,
    db: Session,
):
    """
    Build features for a (user, advertisement) pair.
    """

    ad = (
        db.query(Ad)
        .filter(Ad.id == ad_id)
        .first()
    )

    if not ad:
        return {}

    # Has the user already seen this advertisement?
    previous_impressions = (
        db.query(AdImpression)
        .filter(
            AdImpression.user_id == user_id,
            AdImpression.ad_id == ad_id,
        )
        .count()
    )

    # Has the user clicked this advertisement before?
    previous_clicks = (
        db.query(AdClick)
        .filter(
            AdClick.user_id == user_id,
            AdClick.ad_id == ad_id,
        )
        .count()
    )

    # How interested is the user in this ad's category?
    category_matches = (
        db.query(UserActivity)
        .join(Post, UserActivity.post_id == Post.id)
        .filter(
            UserActivity.user_id == user_id,
            Post.category == ad.category,
        )
        .count()
    )

    return {
        "previous_impressions": previous_impressions,
        "previous_clicks": previous_clicks,
        "category_match_score": category_matches,
    }
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta, timezone

from app.models.post import Post, PostLike, PostComment
from app.models.follow import Follow
from app.models.connection import ConnectionRequest
from app.models.notification import Notification
from app.models.user import User


def get_user_analytics(user_id: int, db: Session):
    total_posts = (
        db.query(Post)
        .filter(Post.user_id == user_id)
        .count()
    )

    total_followers = (
        db.query(Follow)
        .filter(Follow.following_id == user_id)
        .count()
    )

    total_following = (
        db.query(Follow)
        .filter(Follow.follower_id == user_id)
        .count()
    )

    total_connections = (
        db.query(ConnectionRequest)
        .filter(
            (
                (ConnectionRequest.requester_id == user_id) |
                (ConnectionRequest.addressee_id == user_id)
            ),
            ConnectionRequest.status == "accepted"
        )
        .count()
    )

    total_post_likes = (
        db.query(func.count(PostLike.post_id))
        .join(Post, Post.id == PostLike.post_id)
        .filter(Post.user_id == user_id)
        .scalar()
    )

    total_post_comments = (
        db.query(func.count(PostComment.id))
        .join(Post, Post.id == PostComment.post_id)
        .filter(Post.user_id == user_id)
        .scalar()
    )

    return {
        "total_posts": total_posts,
        "total_followers": total_followers,
        "total_following": total_following,
        "total_connections": total_connections,
        "total_likes_received": total_post_likes or 0,
        "total_comments_received": total_post_comments or 0,
    }


def get_top_posts(user_id: int, db: Session):
    posts = (
        db.query(Post)
        .filter(Post.user_id == user_id)
        .all()
    )

    result = []

    for post in posts:
        likes = (
            db.query(PostLike)
            .filter(PostLike.post_id == post.id)
            .count()
        )

        comments = (
            db.query(PostComment)
            .filter(PostComment.post_id == post.id)
            .count()
        )

        result.append({
            "id": post.id,
            "content": post.content,
            "likes": likes,
            "comments": comments,
        })

    result.sort(key=lambda x: x["likes"] + x["comments"], reverse=True)

    return {
        "top_posts": result[:5]
    }


def get_engagement_analytics(user_id: int, db: Session):
    reactions = (
        db.query(func.count(PostLike.post_id))
        .join(Post, Post.id == PostLike.post_id)
        .filter(Post.user_id == user_id)
        .scalar()
    )

    comments = (
        db.query(func.count(PostComment.id))
        .join(Post, Post.id == PostComment.post_id)
        .filter(Post.user_id == user_id)
        .scalar()
    )

    return {
        "reactions": reactions or 0,
        "comments": comments or 0,
        "reposts": 0,
        "saves": 0,
        "sends": 0,
    }


# =============================================================================
# LinkedIn-style Analytics Service Functions
# =============================================================================
# These functions power the 4 missing endpoints that the frontend expects.
# They use ONLY existing tables: Post, PostLike, PostComment, Follow,
# Notification, ConnectionRequest, User.
# =============================================================================


# ── Helpers ───────────────────────────────────────────────────────────────────

def _pct_change(current: int, previous: int) -> float:
    """Return percentage change. Returns 0.0 if previous is 0."""
    if previous == 0:
        return 0.0 if current == 0 else 100.0
    return round((current - previous) / previous * 100, 1)


def _trend(pct: float) -> str:
    """Classify a percentage change as up/down/neutral."""
    if pct > 0:
        return "up"
    if pct < 0:
        return "down"
    return "neutral"


def _week_label(start: datetime, end: datetime) -> str:
    """Format a date range like 'Jul 7–Jul 13'."""
    months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    s = f"{months[start.month-1]} {start.day}"
    e = f"{months[end.month-1]} {end.day}"
    return f"{s}–{e}"


def _get_user_post_ids(user_id: int, db: Session) -> list:
    """Return list of post IDs belonging to the user."""
    rows = db.query(Post.id).filter(Post.user_id == user_id).all()
    return [row[0] for row in rows]


# ── GET /analytics/overview ───────────────────────────────────────────────────

def get_overview_analytics(user_id: int, db: Session, days: int = 7) -> dict:
    """
    Track-performance 4-grid + week label.

    Returns:
        post_impressions  — engagement (likes+comments) on user's posts in period
        total_followers   — current follower count
        profile_viewers   — profile_view notifications in 90 days
        search_appearances — search_appearance notifications in period
        week_label        — human-friendly date range
    """
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    period_start = now - timedelta(days=days)
    prev_period_start = period_start - timedelta(days=days)
    days_90_start = now - timedelta(days=90)
    prev_90_start = days_90_start - timedelta(days=90)

    post_ids = _get_user_post_ids(user_id, db)
    if not post_ids:
        post_ids = [-1]  # ensures queries return 0 instead of error

    # ── Post impressions — proxy: likes + comments on user's posts ──────
    likes_this = (
        db.query(func.count(PostLike.post_id))
        .filter(
            PostLike.post_id.in_(post_ids),
            PostLike.created_at >= period_start,
        )
        .scalar() or 0
    )
    comments_this = (
        db.query(func.count(PostComment.id))
        .filter(
            PostComment.post_id.in_(post_ids),
            PostComment.created_at >= period_start,
        )
        .scalar() or 0
    )
    impressions_this = likes_this + comments_this

    likes_prev = (
        db.query(func.count(PostLike.post_id))
        .filter(
            PostLike.post_id.in_(post_ids),
            PostLike.created_at >= prev_period_start,
            PostLike.created_at < period_start,
        )
        .scalar() or 0
    )
    comments_prev = (
        db.query(func.count(PostComment.id))
        .filter(
            PostComment.post_id.in_(post_ids),
            PostComment.created_at >= prev_period_start,
            PostComment.created_at < period_start,
        )
        .scalar() or 0
    )
    impressions_prev = likes_prev + comments_prev

    # ── Total followers ─────────────────────────────────────────────────
    followers_now = (
        db.query(Follow).filter(Follow.following_id == user_id).count()
    )
    followers_gained_this = (
        db.query(Follow)
        .filter(
            Follow.following_id == user_id,
            Follow.created_at >= period_start,
        )
        .count()
    )
    followers_prior = max(0, followers_now - followers_gained_this)

    # ── Profile viewers — from notifications (last 90 days) ─────────────
    profile_views_90 = (
        db.query(func.count(Notification.id))
        .filter(
            Notification.user_id == user_id,
            Notification.type == "profile_view",
            Notification.created_at >= days_90_start,
        )
        .scalar() or 0
    )
    profile_views_prev = (
        db.query(func.count(Notification.id))
        .filter(
            Notification.user_id == user_id,
            Notification.type == "profile_view",
            Notification.created_at >= prev_90_start,
            Notification.created_at < days_90_start,
        )
        .scalar() or 0
    )

    # ── Search appearances ──────────────────────────────────────────────
    search_this = (
        db.query(func.count(Notification.id))
        .filter(
            Notification.user_id == user_id,
            Notification.type == "search_appearance",
            Notification.created_at >= period_start,
        )
        .scalar() or 0
    )
    search_prev = (
        db.query(func.count(Notification.id))
        .filter(
            Notification.user_id == user_id,
            Notification.type == "search_appearance",
            Notification.created_at >= prev_period_start,
            Notification.created_at < period_start,
        )
        .scalar() or 0
    )

    imp_pct = _pct_change(impressions_this, impressions_prev)
    fol_pct = _pct_change(followers_now, followers_prior)
    pv_pct = _pct_change(profile_views_90, profile_views_prev)
    sa_pct = _pct_change(search_this, search_prev)

    week_label = _week_label(period_start, now)
    pv_sublabel = "Profile viewers in 90 days"
    sa_sublabel = f"Search appearances in {days} days"

    return {
        "post_impressions": {
            "value": impressions_this,
            "change_pct": imp_pct,
            "trend": _trend(imp_pct),
            "label": "Post impressions",
            "sublabel": f"Post impressions in {days} days",
        },
        "total_followers": {
            "value": followers_now,
            "change_pct": fol_pct,
            "trend": _trend(fol_pct),
            "label": "Total followers",
            "sublabel": "Total followers",
        },
        "profile_viewers": {
            "value": profile_views_90,
            "change_pct": pv_pct,
            "trend": _trend(pv_pct),
            "label": "Profile viewers",
            "sublabel": pv_sublabel,
        },
        "search_appearances": {
            "value": search_this,
            "change_pct": sa_pct,
            "trend": _trend(sa_pct),
            "label": "Search appearances",
            "sublabel": sa_sublabel,
        },
        "week_label": week_label,
    }


# ── GET /analytics/content ─────────────────────────────────────────────────────

def get_content_analytics(user_id: int, db: Session, days: int = 7) -> dict:
    """
    Content performance: daily impressions chart, discovery stats,
    engagement breakdown.

    Since there is no dedicated impressions table yet, we proxy
    impressions as likes+comments (user actions on posts).
    """
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    week_start = now - timedelta(days=days)
    prev_week_start = week_start - timedelta(days=days)
    months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]

    post_ids = _get_user_post_ids(user_id, db)
    if not post_ids:
        post_ids = [-1]

    # Clamp days to avoid huge loops
    days = max(1, min(days, 365))

    # ── Build daily impressions (likes+comments per day) ────────────────
    daily_impressions = []
    total_impressions = 0

    for i in range(days):
        day_start = week_start + timedelta(days=i)
        day_end = day_start + timedelta(days=1)

        day_likes = (
            db.query(func.count(PostLike.post_id))
            .filter(
                PostLike.post_id.in_(post_ids),
                PostLike.created_at >= day_start,
                PostLike.created_at < day_end,
            )
            .scalar() or 0
        )
        day_comments = (
            db.query(func.count(PostComment.id))
            .filter(
                PostComment.post_id.in_(post_ids),
                PostComment.created_at >= day_start,
                PostComment.created_at < day_end,
            )
            .scalar() or 0
        )
        day_total = day_likes + day_comments
        total_impressions += day_total

        daily_impressions.append({
            "date": f"{months[day_start.month-1]} {day_start.day}",
            "value": day_total,
        })

    # ── Prior period for % change ───────────────────────────────────────
    prior_likes = (
        db.query(func.count(PostLike.post_id))
        .filter(
            PostLike.post_id.in_(post_ids),
            PostLike.created_at >= prev_week_start,
            PostLike.created_at < week_start,
        )
        .scalar() or 0
    )
    prior_comments = (
        db.query(func.count(PostComment.id))
        .filter(
            PostComment.post_id.in_(post_ids),
            PostComment.created_at >= prev_week_start,
            PostComment.created_at < week_start,
        )
        .scalar() or 0
    )
    prior_total = prior_likes + prior_comments
    imp_pct = _pct_change(total_impressions, prior_total)

    # ── Members reached — unique users who engaged ──────────────────────
    liker_ids = set(
        row[0] for row in db.query(PostLike.user_id)
        .filter(
            PostLike.post_id.in_(post_ids),
            PostLike.created_at >= week_start,
        )
        .all()
    )
    commenter_ids = set(
        row[0] for row in db.query(PostComment.user_id)
        .filter(
            PostComment.post_id.in_(post_ids),
            PostComment.created_at >= week_start,
        )
        .all()
    )
    members_reached = len(liker_ids | commenter_ids)

    # ── Engagement breakdown ────────────────────────────────────────────
    reactions = (
        db.query(func.count(PostLike.post_id))
        .filter(
            PostLike.post_id.in_(post_ids),
            PostLike.created_at >= week_start,
        )
        .scalar() or 0
    )
    comments_count = (
        db.query(func.count(PostComment.id))
        .filter(
            PostComment.post_id.in_(post_ids),
            PostComment.created_at >= week_start,
        )
        .scalar() or 0
    )

    return {
        "total_impressions": total_impressions,
        "impressions_change_pct": imp_pct,
        "impressions_trend": _trend(imp_pct),
        "members_reached": members_reached,
        "daily_impressions": daily_impressions,
        "reactions": reactions,
        "comments": comments_count,
        "reposts": 0,
        "saves": 0,
        "social_engagements": reactions + comments_count,
    }


# ── GET /analytics/weekly-progress ────────────────────────────────────────────

def get_weekly_progress(user_id: int, db: Session) -> dict:
    """Posts and comments created this week."""
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    week_start = now - timedelta(days=7)

    posts_this_week = (
        db.query(Post)
        .filter(Post.user_id == user_id, Post.created_at >= week_start)
        .count()
    )
    comments_this_week = (
        db.query(PostComment)
        .filter(PostComment.user_id == user_id, PostComment.created_at >= week_start)
        .count()
    )

    return {
        "week_label": _week_label(week_start, now),
        "posts_this_week": posts_this_week,
        "comments_this_week": comments_this_week,
        "has_posts": posts_this_week > 0,
        "has_comments": comments_this_week > 0,
    }


# ── GET /analytics/demographics ───────────────────────────────────────────────

def _top_items(items: list, total: int, limit: int = 6) -> list:
    """
    Given a list of (label, count) tuples, return top N as
    [{label, count, pct}] sorted descending by count.
    """
    items.sort(key=lambda x: x[1], reverse=True)
    result = []
    for label, cnt in items[:limit]:
        result.append({
            "label": label or "Unknown",
            "count": cnt,
            "pct": round(cnt / total * 100) if total else 0,
        })
    return result


def _seniority_bucket(exp_level: str) -> str:
    """Map experience level string to a seniority bucket."""
    if not exp_level:
        return None
    lvl = exp_level.lower()
    if any(k in lvl for k in ["intern", "student", "entry", "junior", "fresher"]):
        return "Entry"
    if any(k in lvl for k in ["mid", "associate", "intermediate"]):
        return "Mid-Senior"
    if any(k in lvl for k in ["senior", "lead", "principal", "staff"]):
        return "Senior"
    if any(k in lvl for k in ["manager", "director", "head", "vp"]):
        return "Manager"
    if any(k in lvl for k in ["c-level", "ceo", "cto", "coo", "founder", "exec"]):
        return "Executive"
    return exp_level.strip().title()


def get_top_demographics(user_id: int, db: Session) -> dict:
    """
    Follower demographics broken down by job_title, location, seniority,
    company, and industry — derived from follower User profiles.
    """
    follower_ids = [
        row[0] for row in db.query(Follow.follower_id)
        .filter(Follow.following_id == user_id)
        .all()
    ]
    total = len(follower_ids)

    if total == 0:
        return {
            "total": 0,
            "job_title": [],
            "location": [],
            "seniority": [],
            "company": [],
            "industry": [],
            "company_size": [],
        }

    followers = (
        db.query(User)
        .filter(User.id.in_(follower_ids))
        .all()
    )

    job_counts, loc_counts, sen_counts, comp_counts, ind_counts = {}, {}, {}, {}, {}

    for f in followers:
        # Job title
        jt = (f.current_position or "").strip()
        if jt:
            job_counts[jt] = job_counts.get(jt, 0) + 1

        # Location
        loc = (f.location or "").strip()
        if loc:
            loc_counts[loc] = loc_counts.get(loc, 0) + 1

        # Seniority
        sen = _seniority_bucket(f.experience_level)
        if sen:
            sen_counts[sen] = sen_counts.get(sen, 0) + 1

        # Company
        comp = (f.company or "").strip()
        if comp:
            comp_counts[comp] = comp_counts.get(comp, 0) + 1

        # Industry
        ind = (f.industry or "").strip()
        if ind:
            ind_counts[ind] = ind_counts.get(ind, 0) + 1

    return {
        "total": total,
        "job_title": _top_items(list(job_counts.items()), total),
        "location": _top_items(list(loc_counts.items()), total),
        "seniority": _top_items(list(sen_counts.items()), total),
        "company": _top_items(list(comp_counts.items()), total),
        "industry": _top_items(list(ind_counts.items()), total),
        "company_size": [],
    }

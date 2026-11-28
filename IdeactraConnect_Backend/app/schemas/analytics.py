from pydantic import BaseModel
from typing import List, Optional


class AnalyticsSummary(BaseModel):
    total_posts: int
    total_followers: int
    total_following: int
    total_connections: int
    total_likes_received: int
    total_comments_received: int

    class Config:
        from_attributes = True
        
class EngagementAnalytics(BaseModel):
    reactions: int
    comments: int
    reposts: int
    saves: int
    sends: int

    class Config:
        from_attributes = True

class TopPost(BaseModel):
    id: int
    content: str
    likes: int
    comments: int

    class Config:
        from_attributes = True


class TopPostsResponse(BaseModel):
    top_posts: List[TopPost]

    class Config:
        from_attributes = True


# ── LinkedIn-style Performance Metric ──────────────────────────────────────────

class PerformanceMetric(BaseModel):
    """Single metric with value, trend direction, and human labels."""
    value: int
    change_pct: float
    trend: str          # "up" | "down" | "neutral"
    label: str
    sublabel: str

    class Config:
        from_attributes = True


# ── GET /analytics/overview ───────────────────────────────────────────────────

class OverviewAnalytics(BaseModel):
    """4-grid track-performance card data + week label."""
    post_impressions: PerformanceMetric
    total_followers: PerformanceMetric
    profile_viewers: PerformanceMetric
    search_appearances: PerformanceMetric
    week_label: str

    class Config:
        from_attributes = True


# ── GET /analytics/content ─────────────────────────────────────────────────────

class DailyPoint(BaseModel):
    """Single data point for the impressions line chart."""
    date: str
    value: int

    class Config:
        from_attributes = True


class ContentAnalytics(BaseModel):
    """Content performance chart + discovery + engagement breakdown."""
    total_impressions: int
    impressions_change_pct: float
    impressions_trend: str
    members_reached: int
    daily_impressions: List[DailyPoint]
    reactions: int
    comments: int
    reposts: int
    saves: int
    social_engagements: int

    class Config:
        from_attributes = True


# ── GET /analytics/weekly-progress ─────────────────────────────────────────────

class WeeklyProgress(BaseModel):
    """Posts and comments created this week."""
    week_label: str
    posts_this_week: int
    comments_this_week: int
    has_posts: bool
    has_comments: bool

    class Config:
        from_attributes = True


# ── GET /analytics/demographics ────────────────────────────────────────────────

class DemographicItem(BaseModel):
    """Single demographic bucket with label, count, and percentage."""
    label: str
    count: int
    pct: float

    class Config:
        from_attributes = True


class TopDemographics(BaseModel):
    """Follower demographics broken down by multiple dimensions."""
    total: int
    job_title: List[DemographicItem]
    location: List[DemographicItem]
    seniority: List[DemographicItem]
    company: List[DemographicItem]
    industry: List[DemographicItem]
    company_size: List[DemographicItem]

    class Config:
        from_attributes = True

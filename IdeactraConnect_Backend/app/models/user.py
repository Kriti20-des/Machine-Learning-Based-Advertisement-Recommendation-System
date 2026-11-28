from sqlalchemy import Column, Integer, String, DateTime, Date, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime

from app.database.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=True)

    provider = Column(String, default="local")
    provider_id = Column(String, nullable=True)
    reset_token = Column(String, nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)

    profile_picture = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow, nullable=True)
    is_online = Column(Boolean, default=False, nullable=False)
    is_profile_completed = Column(Boolean, default=False, nullable=False)
    role = Column(String(20), default="user", nullable=False)

    # ── Profile Details ─────────────────────────────────────────────────────────
    username = Column(String(30), unique=True, index=True, nullable=True)
    headline = Column(String, nullable=True)
    bio = Column(String(1000), nullable=True)
    cover_banner = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String, nullable=True)
    location = Column(String, nullable=True)
    website = Column(String, nullable=True)

    # ─ Professional Information ──────────────────────────────────────────────
    current_position = Column(String, nullable=True)
    company = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    experience_level = Column(String, nullable=True)
    employment_status = Column(String, nullable=True)

    # ── Social Links ─────────────────────────────────────────────────────────
    github_link = Column(String, nullable=True)
    linkedin_link = Column(String, nullable=True)
    twitter_link = Column(String, nullable=True)
    portfolio_link = Column(String, nullable=True)
    
    # ─ Subscription & Premium ────────────────────────────────────────────────
    is_premium = Column(Boolean, default=False)
    subscription_tier = Column(String, nullable=True)
    commercial_use_limit = Column(Integer, default=10)
    trial_end_date = Column(DateTime, nullable=True)
    
    # ✅ NEW: Helper property to check if premium is currently active (respects trial expiration)
    @property
    def is_premium_active(self) -> bool:
        if not self.is_premium:
            return False
        # If trial_end_date exists and is in the past, the demo has expired
        if self.trial_end_date is not None and self.trial_end_date < datetime.utcnow():
            return False
        return True
    
    # ─ Module 2: Visibility & Profile Tools ─────────────────────────────────
    profile_strength_score = Column(Integer, default=0)
    open_to_work = Column(Boolean, default=False)
    hiring = Column(Boolean, default=False)
    custom_url_slug = Column(String, unique=True, nullable=True)

    # ─ Relationships ─────────────────────────────────────────────────────────

    # 1. Posts Relationship (Required for PostMetric)
    posts = relationship("Post", back_populates="author")

    # 2. Professional Lists (Cascade deletes ensure clean DB when user is removed)
    skills = relationship("Skill", back_populates="user", cascade="all, delete-orphan")
    education = relationship("Education", back_populates="user", cascade="all, delete-orphan")
    experience = relationship("WorkExperience", back_populates="user", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="user", cascade="all, delete-orphan")
    certifications = relationship("Certification", back_populates="user", cascade="all, delete-orphan")

    # 3. Networking (Connections)
    sent_connections = relationship("Connection", foreign_keys="[Connection.requester_id]", back_populates="requester")
    received_connections = relationship("Connection", foreign_keys="[Connection.addressee_id]", back_populates="addressee")

    # 4. Social Following Relationships (REQUIRED for Follow model)
    following = relationship("Follow", foreign_keys="[Follow.follower_id]", back_populates="follower")
    followers = relationship("Follow", foreign_keys="[Follow.following_id]", back_populates="following")

    # 5. Post Interactions (Required for PostLike)
    post_likes = relationship("PostLike", back_populates="user")
    post_comments = relationship("PostComment", back_populates="user")
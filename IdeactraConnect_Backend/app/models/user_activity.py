from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship
from app.database.base import Base


class UserActivity(Base):
    __tablename__ = "user_activity"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    post_id = Column(
        Integer,
        ForeignKey("posts.id", ondelete="CASCADE"),
        nullable=True,
    )

    related_post_id = Column(
        Integer,
        ForeignKey("posts.id", ondelete="SET NULL"),
        nullable=True,
    )

    activity_type = Column(
        String(20),
        nullable=False,
    )

    category = Column(
        String(50),
        nullable=True,
    )
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User")

    post = relationship(
        "Post",
        foreign_keys=[post_id]
    )

    related_post = relationship(
        "Post",
        foreign_keys=[related_post_id]
    )
"""
Stores advertisement impressions.

An impression is recorded whenever an advertisement is
shown to a user, regardless of whether they click it.
"""

from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
)

from sqlalchemy.orm import relationship

from app.database.base import Base


class AdImpression(Base):
    __tablename__ = "ad_impressions"

    # Primary Key
    id = Column(Integer, primary_key=True, index=True)

    # User who saw the advertisement
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    # Advertisement that was shown
    ad_id = Column(
        Integer,
        ForeignKey("ads.id", ondelete="CASCADE"),
        nullable=False,
    )

    # Timestamp when the ad was displayed
    shown_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    # Relationships
    user = relationship("User")
    ad = relationship("Ad")
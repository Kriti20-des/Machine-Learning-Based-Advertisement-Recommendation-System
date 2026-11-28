from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database.base import Base


class HireAI(Base):
    __tablename__ = "hire_ai"

    id = Column(Integer, primary_key=True, index=True)

    # Job Details
    job_title = Column(String(255), nullable=False)
    employment_type = Column(String(100))
    experience = Column(String(100))
    location = Column(String(255))
    salary_range = Column(String(100))
    job_description = Column(Text)

    # AI Generated Content
    ai_summary = Column(Text)
    required_skills = Column(Text)
    preferred_skills = Column(Text)
    candidate_profile = Column(Text)

    # Timestamp
    created_at = Column(DateTime(timezone=True), server_default=func.now())
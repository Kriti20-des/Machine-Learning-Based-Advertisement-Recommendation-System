from pydantic import BaseModel, Field, field_validator
from typing import Optional, Literal
from datetime import datetime

JobType = Literal["Full-time", "Part-time", "Contract", "Internship", "Remote"]

class JobPosterSchema(BaseModel):
    id: int
    full_name: str
    profile_picture: Optional[str] = None

    class Config:
        from_attributes = True

class JobCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=150)
    company_name: str = Field(..., min_length=1, max_length=150)
    location: Optional[str] = Field(None, max_length=150)
    job_type: JobType
    description: str = Field(..., min_length=1, max_length=5000)
    requirements: Optional[str] = Field(None, max_length=3000)
    salary_range: Optional[str] = Field(None, max_length=100)
    apply_url: Optional[str] = None

    @field_validator("apply_url")
    def validate_apply_url(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_clean = v.strip()
            if not (v_clean.startswith("http://") or v_clean.startswith("https://")):
                raise ValueError("apply_url must start with http:// or https://")
            return v_clean
        return v

class JobUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=150)
    company_name: Optional[str] = Field(None, min_length=1, max_length=150)
    location: Optional[str] = Field(None, max_length=150)
    job_type: Optional[JobType] = None
    description: Optional[str] = Field(None, min_length=1, max_length=5000)
    requirements: Optional[str] = Field(None, max_length=3000)
    salary_range: Optional[str] = Field(None, max_length=100)
    apply_url: Optional[str] = None

    @field_validator("apply_url")
    def validate_apply_url(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_clean = v.strip()
            if not (v_clean.startswith("http://") or v_clean.startswith("https://")):
                raise ValueError("apply_url must start with http:// or https://")
            return v_clean
        return v

class JobResponse(BaseModel):
    id: int
    poster: JobPosterSchema
    title: str
    company_name: str
    location: Optional[str] = None
    job_type: str
    description: str
    requirements: Optional[str] = None
    salary_range: Optional[str] = None
    apply_url: Optional[str] = None
    applicants_count: int
    has_applied: bool = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

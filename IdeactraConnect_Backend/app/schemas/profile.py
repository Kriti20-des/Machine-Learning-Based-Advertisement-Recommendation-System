from pydantic import BaseModel, Field, field_validator, HttpUrl
from typing import Optional, List
from datetime import date, datetime
import re

# ── Skill Schemas ─────────────────────────────────────────────────────────────
class SkillCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50, description="Name of the skill")

    @field_validator("name")
    def clean_name(cls, v: str) -> str:
        return v.strip()

class SkillResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

# ── Education Schemas ──────────────────────────────────────────────────────────
class EducationCreate(BaseModel):
    degree: str = Field(..., min_length=1, max_length=100)
    school_or_college: str = Field(..., min_length=1, max_length=150)
    university: Optional[str] = Field(None, max_length=150)
    start_date: date
    end_date: Optional[date] = None
    grade: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = Field(None, max_length=1000)

    @field_validator("end_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        start_date = values.get("start_date")
        if start_date and v and v < start_date:
            raise ValueError("End date cannot be earlier than start date")
        return v

class EducationUpdate(BaseModel):
    degree: Optional[str] = Field(None, min_length=1, max_length=100)
    school_or_college: Optional[str] = Field(None, min_length=1, max_length=150)
    university: Optional[str] = Field(None, max_length=150)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    grade: Optional[str] = Field(None, max_length=50)
    description: Optional[str] = Field(None, max_length=1000)

    @field_validator("end_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        start_date = values.get("start_date")
        if start_date and v and v < start_date:
            raise ValueError("End date cannot be earlier than start date")
        return v

class EducationResponse(BaseModel):
    id: int
    degree: str
    school_or_college: str
    university: Optional[str]
    start_date: date
    end_date: Optional[date]
    grade: Optional[str]
    description: Optional[str]
    college: Optional[str] = None
    start_year: Optional[str] = None
    end_year: Optional[str] = None

    class Config:
        from_attributes = True

# ── Work Experience Schemas ───────────────────────────────────────────────────
class ExperienceCreate(BaseModel):
    company: str = Field(..., min_length=1, max_length=150)
    position: str = Field(..., min_length=1, max_length=150)
    start_date: date
    end_date: Optional[date] = None
    currently_working: bool = False
    description: Optional[str] = Field(None, max_length=2000)

    @field_validator("end_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        start_date = values.get("start_date")
        if start_date and v and v < start_date:
            raise ValueError("End date cannot be earlier than start date")
        return v

class ExperienceUpdate(BaseModel):
    company: Optional[str] = Field(None, min_length=1, max_length=150)
    position: Optional[str] = Field(None, min_length=1, max_length=150)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    currently_working: Optional[bool] = None
    description: Optional[str] = Field(None, max_length=2000)

    @field_validator("end_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        start_date = values.get("start_date")
        if start_date and v and v < start_date:
            raise ValueError("End date cannot be earlier than start date")
        return v

class ExperienceResponse(BaseModel):
    id: int
    company: str
    position: str
    start_date: date
    end_date: Optional[date]
    currently_working: bool
    description: Optional[str]
    role: Optional[str] = None

    class Config:
        from_attributes = True

# ── Project Schemas ────────────────────────────────────────────────────────────
class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=150)
    description: str = Field(..., min_length=1, max_length=1000)
    technologies: Optional[str] = Field(None, description="Comma-separated technologies")
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None

    @field_validator("end_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        start_date = values.get("start_date")
        if start_date and v and v < start_date:
            raise ValueError("End date cannot be earlier than start date")
        return v

    @field_validator("github_url", "live_url")
    def validate_urls(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_str = v.strip()
            if not (v_str.startswith("http://") or v_str.startswith("https://")):
                raise ValueError("URL must start with http:// or https://")
            return v_str
        return v

class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = Field(None, min_length=1, max_length=1000)
    technologies: Optional[str] = None
    github_url: Optional[str] = None
    live_url: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None

    @field_validator("end_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        start_date = values.get("start_date")
        if start_date and v and v < start_date:
            raise ValueError("End date cannot be earlier than start date")
        return v

    @field_validator("github_url", "live_url")
    def validate_urls(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_str = v.strip()
            if not (v_str.startswith("http://") or v_str.startswith("https://")):
                raise ValueError("URL must start with http:// or https://")
            return v_str
        return v

class ProjectResponse(BaseModel):
    id: int
    title: str
    description: str
    technologies: Optional[str]
    github_url: Optional[str]
    live_url: Optional[str]
    start_date: Optional[date]
    end_date: Optional[date]

    class Config:
        from_attributes = True

# ── Certification Schemas ──────────────────────────────────────────────────────
class CertificationCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    organization: str = Field(..., min_length=1, max_length=150)
    issue_date: date
    expiry_date: Optional[date] = None
    credential_url: Optional[str] = None

    @field_validator("expiry_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        issue_date = values.get("issue_date")
        if issue_date and v and v < issue_date:
            raise ValueError("Expiry date cannot be earlier than issue date")
        return v

    @field_validator("credential_url")
    def validate_url(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_str = v.strip()
            if not (v_str.startswith("http://") or v_str.startswith("https://")):
                raise ValueError("URL must start with http:// or https://")
            return v_str
        return v

class CertificationUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    organization: Optional[str] = Field(None, min_length=1, max_length=150)
    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None
    credential_url: Optional[str] = None

    @field_validator("expiry_date")
    def validate_dates(cls, v: Optional[date], info) -> Optional[date]:
        values = info.data
        issue_date = values.get("issue_date")
        if issue_date and v and v < issue_date:
            raise ValueError("Expiry date cannot be earlier than issue date")
        return v

    @field_validator("credential_url")
    def validate_url(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_str = v.strip()
            if not (v_str.startswith("http://") or v_str.startswith("https://")):
                raise ValueError("URL must start with http:// or https://")
            return v_str
        return v

class CertificationResponse(BaseModel):
    id: int
    name: str
    organization: str
    issue_date: date
    expiry_date: Optional[date]
    credential_url: Optional[str]

    class Config:
        from_attributes = True

# ── Profile Update & Response Schemas ──────────────────────────────────────────
class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    username: Optional[str] = Field(None, min_length=3, max_length=30)
    headline: Optional[str] = Field(None, max_length=120)
    bio: Optional[str] = Field(None, max_length=1000)
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(None, max_length=20)
    location: Optional[str] = Field(None, max_length=100)
    website: Optional[str] = None

    current_position: Optional[str] = Field(None, max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    industry: Optional[str] = Field(None, max_length=100)
    experience_level: Optional[str] = Field(None, max_length=50)
    employment_status: Optional[str] = Field(None, max_length=50)

    github_link: Optional[str] = None
    linkedin_link: Optional[str] = None
    twitter_link: Optional[str] = None
    portfolio_link: Optional[str] = None

    @field_validator("username")
    def validate_username(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_clean = v.strip().lower()
            if not re.match(r"^[a-zA-Z0-9_]+$", v_clean):
                raise ValueError("Username must contain only alphanumeric characters or underscores")
            return v_clean
        return v

    @field_validator("phone")
    def validate_phone(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_clean = v.strip()
            if not re.match(r"^\+?[0-9\s\-()]{7,20}$", v_clean):
                raise ValueError("Invalid phone number format")
            return v_clean
        return v

    @field_validator("website", "github_link", "linkedin_link", "twitter_link", "portfolio_link")
    def validate_links(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_clean = v.strip()
            if not (v_clean.startswith("http://") or v_clean.startswith("https://")):
                raise ValueError("Links must start with http:// or https://")
            return v_clean
        return v

class ProfileResponse(BaseModel):
    id: int
    full_name: str
    name: Optional[str] = None
    email: str
    username: Optional[str]
    headline: Optional[str]
    bio: Optional[str]
    profile_picture: Optional[str]
    profile_image: Optional[str] = None
    cover_banner: Optional[str]
    phone: Optional[str]
    date_of_birth: Optional[date]
    gender: Optional[str]
    location: Optional[str]
    website: Optional[str]

    current_position: Optional[str]
    company: Optional[str]
    industry: Optional[str]
    experience_level: Optional[str]
    employment_status: Optional[str]

    github_link: Optional[str]
    linkedin_link: Optional[str]
    twitter_link: Optional[str]
    portfolio_link: Optional[str]

    skills: List[SkillResponse] = []
    education: List[EducationResponse] = []
    experience: List[ExperienceResponse] = []
    projects: List[ProjectResponse] = []
    certifications: List[CertificationResponse] = []

    profile_completion: int
    followers_count: int = 0
    following_count: int = 0
    is_blocked: bool = False
    has_blocked_me: bool = False
    connections_count: int = 0
    profile_views: int = 0

    class Config:
        from_attributes = True

# ── Follow & Search Response Schemas ──────────────────────────────────────────
class FollowStatusResponse(BaseModel):
    follower_id: int
    following_id: int
    is_following: bool

class FollowStatusCheckResponse(BaseModel):
    is_following: bool

class FollowUserListResponse(BaseModel):
    id: int
    full_name: str
    username: Optional[str]
    headline: Optional[str]
    profile_picture: Optional[str]

    class Config:
        from_attributes = True

class UserSearchItem(BaseModel):
    id: int
    full_name: str
    username: Optional[str]
    headline: Optional[str]
    location: Optional[str]
    company: Optional[str]
    profile_picture: Optional[str]
    skills: List[str] = []

    class Config:
        from_attributes = True

class UserSearchResponse(BaseModel):
    results: List[UserSearchItem]
    total: int
    page: int
    size: int

class EducationInput(BaseModel):
    college: str = Field(..., min_length=1, max_length=150)
    degree: str = Field(..., min_length=1, max_length=100)
    start_year: str = Field(..., min_length=4, max_length=4)
    end_year: Optional[str] = Field(None, min_length=4, max_length=4)

class ExperienceInput(BaseModel):
    company: str = Field(..., min_length=1, max_length=150)
    role: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = Field(None, max_length=2000)
    start_date: date
    end_date: Optional[date] = None

class SimpleProfileMeUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    username: Optional[str] = Field(None, min_length=3, max_length=30)
    bio: Optional[str] = Field(None, max_length=1000)
    location: Optional[str] = Field(None, max_length=100)
    profile_picture: Optional[str] = None
    profile_image: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    is_profile_completed: Optional[bool] = None
    skills: Optional[List[str]] = None
    education: Optional[List[EducationInput]] = None
    experience: Optional[List[ExperienceInput]] = None

    @field_validator("username")
    def validate_username(cls, v: Optional[str]) -> Optional[str]:
        if v:
            v_clean = v.strip().lower()
            if not re.match(r"^[a-zA-Z0-9_]+$", v_clean):
                raise ValueError("Username must contain only alphanumeric characters or underscores")
            return v_clean
        return v

    @field_validator("date_of_birth")
    @classmethod
    def validate_dob(cls, v: Optional[date]) -> Optional[date]:
        if v:
            today = date.today()
            if v > today:
                raise ValueError("Date of birth cannot be in the future")
            age = today.year - v.year - ((today.month, today.day) < (v.month, v.day))
            if age < 16:
                raise ValueError("You must be at least 16 years old")
        return v


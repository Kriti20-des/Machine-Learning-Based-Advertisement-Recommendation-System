from pydantic import BaseModel


class HireAIRequest(BaseModel):
    job_title: str
    employment_type: str
    experience: str
    location: str
    salary_range: str
    job_description: str


class HireAIResponse(BaseModel):
    ai_summary: str
    required_skills: list[str]
    preferred_skills: list[str]
    candidate_profile: str

class GenerateDescriptionRequest(BaseModel):
    job_title: str
    keywords: str
    employment_type: str | None = None
    location: str | None = None
    company_description: str | None = None
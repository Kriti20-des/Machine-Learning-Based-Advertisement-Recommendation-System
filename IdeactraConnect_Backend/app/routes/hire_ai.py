from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.hire_ai import HireAI
from app.schemas.hire_ai import HireAIRequest, GenerateDescriptionRequest
from app.services.ai_service import generate_hiring_insights, generate_job_description

router = APIRouter(
    prefix="/hire-with-ai",
    tags=["Hire With AI"]
)


@router.post("/analyze")
def analyze_job(
    data: HireAIRequest,
    db: Session = Depends(get_db)
):

    try:
        ai_result = generate_hiring_insights(data)

        job = HireAI(
            job_title=data.job_title,
            employment_type=data.employment_type,
            experience=data.experience,
            location=data.location,
            salary_range=data.salary_range,
            job_description=data.job_description,

            ai_summary=ai_result["ai_summary"],
            required_skills=", ".join(ai_result["required_skills"]),
            preferred_skills=", ".join(ai_result["preferred_skills"]),
            candidate_profile=ai_result["candidate_profile"],
        )

        db.add(job)
        db.commit()
        db.refresh(job)

        return {
            "success": True,
            "message": "AI analysis generated successfully.",
            "data": {
                "id": job.id,
                "job_title": job.job_title,
                "employment_type": job.employment_type,
                "experience": job.experience,
                "location": job.location,
                "salary_range": job.salary_range,
                "job_description": job.job_description,
                "ai_summary": job.ai_summary,
                "required_skills": ai_result["required_skills"],
                "preferred_skills": ai_result["preferred_skills"],
                "candidate_profile": job.candidate_profile,
            },
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )


@router.post("/generate-description")
def generate_description(payload: GenerateDescriptionRequest):

    payload.keywords = (payload.keywords or "").strip()

    try:
        description = generate_job_description(payload)

        return {
            "success": True,
            "description": description,
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from fastapi import HTTPException, status
from typing import List, Optional

from app.models.job import Job, JobApplication
from app.models.user import User
from app.schemas.job import JobCreate, JobUpdate

def _map_poster(poster: User) -> dict:
    return {
        "id": poster.id,
        "full_name": poster.full_name,
        "profile_picture": poster.profile_picture
    }

def _map_job(job: Job, current_user_id: int, db: Session) -> dict:
    applicants_count = db.query(JobApplication).filter(JobApplication.job_id == job.id).count()
    has_applied = db.query(JobApplication).filter(
        JobApplication.job_id == job.id,
        JobApplication.user_id == current_user_id
    ).first() is not None

    return {
        "id": job.id,
        "poster": _map_poster(job.poster),
        "title": job.title,
        "company_name": job.company_name,
        "location": job.location,
        "job_type": job.job_type,
        "description": job.description,
        "requirements": job.requirements,
        "salary_range": job.salary_range,
        "apply_url": job.apply_url,
        "applicants_count": applicants_count,
        "has_applied": has_applied,
        "created_at": job.created_at,
        "updated_at": job.updated_at
    }

def create_job(user_id: int, payload: JobCreate, db: Session) -> dict:
    job = Job(
        posted_by=user_id,
        title=payload.title,
        company_name=payload.company_name,
        location=payload.location,
        job_type=payload.job_type,
        description=payload.description,
        requirements=payload.requirements,
        salary_range=payload.salary_range,
        apply_url=payload.apply_url
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return _map_job(job, user_id, db)

def get_jobs(
    current_user_id: int,
    db: Session,
    search: Optional[str] = None,
    job_type: Optional[str] = None,
    location: Optional[str] = None
) -> List[dict]:
    query = db.query(Job)
    filters = []

    # Broad search across title, company, and description
    if search:
        search_clean = f"%{search.strip()}%"
        filters.append(or_(
            Job.title.ilike(search_clean),
            Job.company_name.ilike(search_clean),
            Job.description.ilike(search_clean)
        ))

    if job_type:
        filters.append(Job.job_type.ilike(job_type.strip()))

    if location:
        filters.append(Job.location.ilike(f"%{location.strip()}%"))

    if filters:
        query = query.filter(and_(*filters))

    # Return newest first
    jobs = query.order_by(Job.created_at.desc()).all()
    return [_map_job(j, current_user_id, db) for j in jobs]

def get_job_by_id(job_id: int, current_user_id: int, db: Session) -> dict:
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    return _map_job(job, current_user_id, db)

def update_job(job_id: int, user_id: int, payload: JobUpdate, db: Session) -> dict:
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    if job.posted_by != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to edit this job"
        )

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(job, key, value)

    db.commit()
    db.refresh(job)
    return _map_job(job, user_id, db)

def delete_job(job_id: int, user_id: int, db: Session) -> bool:
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    if job.posted_by != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this job"
        )
    db.delete(job)
    db.commit()
    return True

async def apply_to_job(job_id: int, user_id: int, db: Session) -> bool:
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    if job.posted_by == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot apply to your own job posting"
        )

    existing = db.query(JobApplication).filter(
        JobApplication.job_id == job_id,
        JobApplication.user_id == user_id
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied to this job"
        )

    application = JobApplication(job_id=job_id, user_id=user_id)
    db.add(application)
    db.commit()

    # Trigger notification to the job poster
    from app.services.notification_service import create_notification
    applicant = db.query(User).filter(User.id == user_id).first()
    await create_notification(
        db=db,
        user_id=job.posted_by,
        sender_id=user_id,
        notif_type="job_application",
        reference_id=job_id,
        content=f"{applicant.full_name} applied to your job posting for {job.title}."
    )

    return True

def withdraw_application(job_id: int, user_id: int, db: Session) -> bool:
    application = db.query(JobApplication).filter(
        JobApplication.job_id == job_id,
        JobApplication.user_id == user_id
    ).first()
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="You have not applied to this job"
        )
    db.delete(application)
    db.commit()
    return True

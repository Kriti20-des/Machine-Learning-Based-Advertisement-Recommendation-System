from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.job import JobCreate, JobUpdate, JobResponse
from app.services import job_service

router = APIRouter(
    prefix="/jobs",
    tags=["Jobs System"],
)

@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED, summary="Create a new job posting")
def create_a_job(
    payload: JobCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return job_service.create_job(user_id=current_user.id, payload=payload, db=db)

@router.get("", response_model=List[JobResponse], summary="Search and list job postings")
def get_jobs(
    search: Optional[str] = Query(None, description="Search by title, company, or description"),
    job_type: Optional[str] = Query(None, description="Filter by job type (e.g. Full-time, Remote)"),
    location: Optional[str] = Query(None, description="Filter by location"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return job_service.get_jobs(
        current_user_id=current_user.id,
        db=db,
        search=search,
        job_type=job_type,
        location=location
    )

@router.get("/{job_id}", response_model=JobResponse, summary="Get details of a single job")
def get_single_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return job_service.get_job_by_id(job_id=job_id, current_user_id=current_user.id, db=db)

@router.put("/{job_id}", response_model=JobResponse, summary="Update own job posting")
def update_a_job(
    job_id: int,
    payload: JobUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return job_service.update_job(job_id=job_id, user_id=current_user.id, payload=payload, db=db)

@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete own job posting")
def delete_a_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    job_service.delete_job(job_id=job_id, user_id=current_user.id, db=db)
    return None

@router.post("/{job_id}/apply", status_code=status.HTTP_200_OK, summary="Apply to a job")
async def apply_to_a_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    await job_service.apply_to_job(job_id=job_id, user_id=current_user.id, db=db)
    return {"message": "Application submitted successfully"}

@router.delete("/{job_id}/apply", status_code=status.HTTP_200_OK, summary="Withdraw a job application")
def withdraw_a_job_application(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    job_service.withdraw_application(job_id=job_id, user_id=current_user.id, db=db)
    return {"message": "Application withdrawn successfully"}

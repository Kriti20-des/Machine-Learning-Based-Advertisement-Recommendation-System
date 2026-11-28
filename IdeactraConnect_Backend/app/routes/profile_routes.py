import logging
from fastapi import APIRouter, Depends, status, UploadFile, File, Request, HTTPException
from sqlalchemy.orm import Session

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.profile import (
    ProfileUpdate, ProfileResponse, SkillCreate, SkillResponse,
    EducationCreate, EducationUpdate, EducationResponse,
    ExperienceCreate, ExperienceUpdate, ExperienceResponse,
    ProjectCreate, ProjectUpdate, ProjectResponse,
    CertificationCreate, CertificationUpdate, CertificationResponse,
    SimpleProfileMeUpdate
)
from app.services import profile_service
from app.utils import storage_service

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/profile",
    tags=["Profile Dashboard"],
)

def save_uploaded_image(file: UploadFile, subfolder: str) -> str:
    # Validate file type
    content_type = file.content_type or ""
    if not content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image (JPEG/PNG/GIF/etc.)"
        )

    try:
        return storage_service.save_image(file.file, subfolder, file.filename, content_type)
    except Exception as exc:
        logger.error(f"Failed to save uploaded image: {exc}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save uploaded image"
        )

# ── PROFILE GET / UPDATE ──────────────────────────────────────────────────────
@router.get("/me", response_model=ProfileResponse, summary="Get own user profile")
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile_data = profile_service.get_profile_by_user_id(current_user.id, db)
    return ProfileResponse(**profile_data)

@router.put("/me", response_model=ProfileResponse, summary="Update own user profile details")
def update_my_simple_profile(
    payload: SimpleProfileMeUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile_data = profile_service.update_simple_profile(current_user.id, payload, db)
    return ProfileResponse(**profile_data)

@router.get("/completion-status", summary="Get profile completion status")
def get_completion_status(
    current_user: User = Depends(get_current_user)
):
    return {"is_profile_completed": current_user.is_profile_completed}

@router.get("/check-username", summary="Check username availability")
def check_username(
    username: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    username_clean = username.strip().lower()
    import re
    if not re.match(r"^[a-zA-Z0-9_]+$", username_clean):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username must contain only alphanumeric characters or underscores"
        )
    if len(username_clean) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username must be at least 3 characters long"
        )
    if len(username_clean) > 30:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username must be at most 30 characters long"
        )
    
    if current_user.username == username_clean:
        return {"available": True}
        
    existing = db.query(User).filter(User.username == username_clean).first()
    return {"available": existing is None}

@router.get("/{user_id}", response_model=ProfileResponse, summary="Get user profile by ID")
async def get_user_profile(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile_data = profile_service.get_profile_by_user_id(user_id, db, current_user_id=current_user.id)
    
    if user_id != current_user.id:
        from app.services import notification_service
        await notification_service.create_notification(
            db=db,
            user_id=user_id,
            sender_id=current_user.id,
            notif_type="profile_view",
            reference_id=current_user.id,
            content=f"{current_user.full_name} viewed your profile."
        )
        
    return ProfileResponse(**profile_data)

@router.post("/upload-image", summary="Upload profile image picture")
def upload_profile_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    path = save_uploaded_image(file, "avatars")
    
    # Save URL path in user column
    current_user.profile_picture = path
    db.commit()
    
    return {"message": "Image uploaded successfully", "url": path}


# ── SKILLS CRUD ─────────────────────────────────────────────────────────────
@router.post("/skills", response_model=SkillResponse, status_code=status.HTTP_201_CREATED, summary="Add a skill")
def add_new_skill(
    payload: SkillCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return profile_service.add_skill(current_user.id, payload, db)


@router.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Remove a skill")
def remove_existing_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile_service.remove_skill(current_user.id, skill_id, db)
    return


# ── EDUCATION CRUD ──────────────────────────────────────────────────────────
@router.post("/education", response_model=EducationResponse, status_code=status.HTTP_201_CREATED, summary="Add education record")
def add_new_education(
    payload: EducationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return profile_service.add_education(current_user.id, payload, db)


@router.put("/education/{edu_id}", response_model=EducationResponse, summary="Update education record")
def update_existing_education(
    edu_id: int,
    payload: EducationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return profile_service.update_education(current_user.id, edu_id, payload, db)


@router.delete("/education/{edu_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete education record")
def delete_existing_education(
    edu_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile_service.delete_education(current_user.id, edu_id, db)
    return


# ── EXPERIENCE CRUD ─────────────────────────────────────────────────────────
@router.post("/experience", response_model=ExperienceResponse, status_code=status.HTTP_201_CREATED, summary="Add work experience")
def add_new_experience(
    payload: ExperienceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return profile_service.add_experience(current_user.id, payload, db)


@router.put("/experience/{exp_id}", response_model=ExperienceResponse, summary="Update work experience")
def update_existing_experience(
    exp_id: int,
    payload: ExperienceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return profile_service.update_experience(current_user.id, exp_id, payload, db)


@router.delete("/experience/{exp_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete work experience")
def delete_existing_experience(
    exp_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile_service.delete_experience(current_user.id, exp_id, db)
    return




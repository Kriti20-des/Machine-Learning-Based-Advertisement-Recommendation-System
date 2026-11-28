from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Optional

from app.models.user import User
from app.models.profile_details import Skill, Education, WorkExperience, Project, Certification
from app.models.follow import Follow

from app.schemas.profile import (
    ProfileUpdate, SkillCreate,
    EducationCreate, EducationUpdate,
    ExperienceCreate, ExperienceUpdate,
    ProjectCreate, ProjectUpdate,
    CertificationCreate, CertificationUpdate,
    SimpleProfileMeUpdate
)

def calculate_completion_score(user: User) -> int:
    score = 0
    
    # 1. Basic Info (20%) - 5% each for username, headline, location, website
    if user.username:
        score += 5
    if user.headline:
        score += 5
    if user.location:
        score += 5
    if user.website:
        score += 5
        
    # 2. Photo (10%)
    if user.profile_picture:
        score += 10
        
    # 3. Bio (10%)
    if user.bio:
        score += 10
        
    # 4. Skills (15%) - at least one skill
    if user.skills and len(user.skills) > 0:
        score += 15
        
    # 5. Education (15%) - at least one education record
    if user.education and len(user.education) > 0:
        score += 15
        
    # 6. Experience (15%) - at least one experience record
    if user.experience and len(user.experience) > 0:
        score += 15
        
    # 7. Projects (15%) - at least one project
    if user.projects and len(user.projects) > 0:
        score += 15
        
    return score

def get_profile_by_user_id(user_id: int, db: Session, current_user_id: Optional[int] = None) -> dict:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    is_blocked = False
    has_blocked_me = False
    
    if current_user_id and current_user_id != user_id:
        from app.services import block_service
        is_blocked = block_service.has_blocked(current_user_id, user_id, db)
        has_blocked_me = block_service.has_blocked(user_id, current_user_id, db)
        
        if has_blocked_me:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
    # Get follower/following counts
    followers_count = db.query(Follow).filter(Follow.following_id == user_id).count() if not is_blocked else 0
    following_count = db.query(Follow).filter(Follow.follower_id == user_id).count() if not is_blocked else 0

    # Get connections count (accepted connection requests)
    from app.models.connection import ConnectionRequest
    connections_count = db.query(ConnectionRequest).filter(
        (
            (ConnectionRequest.requester_id == user_id) |
            (ConnectionRequest.addressee_id == user_id)
        ),
        ConnectionRequest.status == "accepted"
    ).count() if not is_blocked else 0

    # Get profile views count (notifications of type profile_view)
    from app.models.notification import Notification
    profile_views = db.query(Notification).filter(
        Notification.user_id == user_id,
        Notification.type == "profile_view"
    ).count() if not is_blocked else 0
    
    completion_score = calculate_completion_score(user)
    
    # Map education list
    education_list = []
    if not is_blocked:
        for edu in user.education:
            education_list.append({
                "id": edu.id,
                "degree": edu.degree,
                "school_or_college": edu.school_or_college,
                "university": edu.university,
                "start_date": edu.start_date,
                "end_date": edu.end_date,
                "grade": edu.grade,
                "description": edu.description,
                "college": edu.school_or_college,
                "start_year": str(edu.start_date.year) if edu.start_date else None,
                "end_year": str(edu.end_date.year) if edu.end_date else None,
            })

    # Map experience list
    experience_list = []
    if not is_blocked:
        for exp in user.experience:
            experience_list.append({
                "id": exp.id,
                "company": exp.company,
                "position": exp.position,
                "start_date": exp.start_date,
                "end_date": exp.end_date,
                "currently_working": exp.currently_working,
                "description": exp.description,
                "role": exp.position,
            })

    # Convert ORM to dictionary structure compatible with ProfileResponse schema
    profile_data = {
        "id": user.id,
        "full_name": user.full_name,
        "name": user.full_name,
        "email": user.email,
        "username": user.username,
        "headline": user.headline,
        "bio": user.bio if not is_blocked else None,
        "profile_picture": user.profile_picture,
        "profile_image": user.profile_picture,
        "cover_banner": user.cover_banner if not is_blocked else None,
        "phone": user.phone if not is_blocked else None,
        "date_of_birth": user.date_of_birth if not is_blocked else None,
        "gender": user.gender if not is_blocked else None,
        "location": user.location if not is_blocked else None,
        "website": user.website if not is_blocked else None,
        "current_position": user.current_position if not is_blocked else None,
        "company": user.company if not is_blocked else None,
        "industry": user.industry if not is_blocked else None,
        "experience_level": user.experience_level if not is_blocked else None,
        "employment_status": user.employment_status if not is_blocked else None,
        "github_link": user.github_link if not is_blocked else None,
        "linkedin_link": user.linkedin_link if not is_blocked else None,
        "twitter_link": user.twitter_link if not is_blocked else None,
        "portfolio_link": user.portfolio_link if not is_blocked else None,
        "skills": user.skills if not is_blocked else [],
        "education": education_list,
        "experience": experience_list,
        "projects": user.projects if not is_blocked else [],
        "certifications": user.certifications if not is_blocked else [],
        "profile_completion": completion_score,
        "followers_count": followers_count,
        "following_count": following_count,
        "connections_count": connections_count,
        "profile_views": profile_views,
        "is_blocked": is_blocked,
        "has_blocked_me": has_blocked_me
    }
    
    return profile_data

def update_profile(user_id: int, payload: ProfileUpdate, db: Session) -> dict:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    # Uniqueness check on username if updated
    if payload.username and payload.username != user.username:
        existing_username = db.query(User).filter(User.username == payload.username).first()
        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username is already taken"
            )
            
    # Apply changes
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(user, key, value)
        
    db.commit()
    db.refresh(user)
    
    return get_profile_by_user_id(user_id, db)

# ── Skills Operations ─────────────────────────────────────────────────────────
def add_skill(user_id: int, payload: SkillCreate, db: Session) -> Skill:
    name_clean = payload.name.strip()
    
    # Check duplicate
    existing = db.query(Skill).filter(Skill.user_id == user_id, Skill.name == name_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Skill already exists on this profile"
        )
        
    skill = Skill(user_id=user_id, name=name_clean)
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill

def remove_skill(user_id: int, skill_id: int, db: Session):
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")
        
    if skill.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to remove this skill")
        
    db.delete(skill)
    db.commit()

# ── Education Operations ──────────────────────────────────────────────────────
def add_education(user_id: int, payload: EducationCreate, db: Session) -> Education:
    edu = Education(user_id=user_id, **payload.model_dump())
    db.add(edu)
    db.commit()
    db.refresh(edu)
    return edu

def update_education(user_id: int, edu_id: int, payload: EducationUpdate, db: Session) -> Education:
    edu = db.query(Education).filter(Education.id == edu_id).first()
    if not edu:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found")
        
    if edu.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this record")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(edu, key, value)
        
    db.commit()
    db.refresh(edu)
    return edu

def delete_education(user_id: int, edu_id: int, db: Session):
    edu = db.query(Education).filter(Education.id == edu_id).first()
    if not edu:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found")
        
    if edu.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this record")
        
    db.delete(edu)
    db.commit()

# ── Experience Operations ─────────────────────────────────────────────────────
def add_experience(user_id: int, payload: ExperienceCreate, db: Session) -> WorkExperience:
    exp = WorkExperience(user_id=user_id, **payload.model_dump())
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp

def update_experience(user_id: int, exp_id: int, payload: ExperienceUpdate, db: Session) -> WorkExperience:
    exp = db.query(WorkExperience).filter(WorkExperience.id == exp_id).first()
    if not exp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Work experience record not found")
        
    if exp.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this record")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(exp, key, value)
        
    db.commit()
    db.refresh(exp)
    return exp

def delete_experience(user_id: int, exp_id: int, db: Session):
    exp = db.query(WorkExperience).filter(WorkExperience.id == exp_id).first()
    if not exp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Work experience record not found")
        
    if exp.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this record")
        
    db.delete(exp)
    db.commit()

# ── Projects Operations ───────────────────────────────────────────────────────
def add_project(user_id: int, payload: ProjectCreate, db: Session) -> Project:
    proj = Project(user_id=user_id, **payload.model_dump())
    db.add(proj)
    db.commit()
    db.refresh(proj)
    return proj

def update_project(user_id: int, proj_id: int, payload: ProjectUpdate, db: Session) -> Project:
    proj = db.query(Project).filter(Project.id == proj_id).first()
    if not proj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
        
    if proj.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this project")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(proj, key, value)
        
    db.commit()
    db.refresh(proj)
    return proj

def delete_project(user_id: int, proj_id: int, db: Session):
    proj = db.query(Project).filter(Project.id == proj_id).first()
    if not proj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
        
    if proj.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this project")
        
    db.delete(proj)
    db.commit()

# ── Certifications Operations ─────────────────────────────────────────────────
def add_certification(user_id: int, payload: CertificationCreate, db: Session) -> Certification:
    cert = Certification(user_id=user_id, **payload.model_dump())
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert

def update_certification(user_id: int, cert_id: int, payload: CertificationUpdate, db: Session) -> Certification:
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found")
        
    if cert.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this certification")
        
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(cert, key, value)
        
    db.commit()
    db.refresh(cert)
    return cert

def delete_certification(user_id: int, cert_id: int, db: Session):
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found")
        
    if cert.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this certification")
        
    db.delete(cert)
    db.commit()

def update_simple_profile(user_id: int, payload: SimpleProfileMeUpdate, db: Session) -> dict:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    # Uniqueness check on username if updated
    if payload.username and payload.username != user.username:
        existing_username = db.query(User).filter(User.username == payload.username).first()
        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username is already taken"
            )
            
    # Apply changes
    update_data = payload.model_dump(exclude_unset=True)
    skills = update_data.pop("skills", None)
    education = update_data.pop("education", None)
    experience = update_data.pop("experience", None)
    
    # Map name & profile_image
    name = update_data.pop("name", None)
    profile_image = update_data.pop("profile_image", None)
    profile_picture = update_data.pop("profile_picture", None)
    
    if name is not None:
        user.full_name = name
    if profile_image:
        user.profile_picture = profile_image
    elif profile_picture:
        user.profile_picture = profile_picture
        
    for key, value in update_data.items():
        setattr(user, key, value)
        
    # Skip nested list modifications under PUT /profile/me (delegated to individual CRUD endpoints)
    pass
            
    db.commit()
    db.refresh(user)
    
    return get_profile_by_user_id(user_id, db)


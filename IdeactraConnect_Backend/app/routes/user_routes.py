from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User

router = APIRouter(prefix="/users", tags=["Users"])

# Pydantic schema for incoming user updates
# app/routes/user_routes.py
class UserUpdateSchema(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    industry: Optional[str] = None
    gender: Optional[str] = None
    verification_status: Optional[str] = None

@router.put("/me")
def update_current_user(
    data: UserUpdateSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if data.full_name is not None:
        current_user.full_name = data.full_name
    if data.email is not None:
        current_user.email = data.email
    if data.phone is not None:
        current_user.phone = data.phone
    if data.location is not None:
        current_user.location = data.location
    if data.industry is not None:
        current_user.industry = data.industry
    if data.gender is not None:
        current_user.gender = data.gender
    if data.verification_status is not None:
        current_user.verification_status = data.verification_status

    db.commit()
    db.refresh(current_user)
    
    return {
        "id": current_user.id,
        "name": current_user.full_name,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "phone": current_user.phone,
        "location": current_user.location,
        "industry": current_user.industry,
        "gender": current_user.gender,
        "verificationStatus": current_user.verification_status,
        "verification_status": current_user.verification_status
    }
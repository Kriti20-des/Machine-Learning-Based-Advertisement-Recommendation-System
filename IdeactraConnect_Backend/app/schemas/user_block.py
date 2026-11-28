from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class UserBlockBase(BaseModel):
    blocked_id: int

class UserBlockCreate(UserBlockBase):
    pass

class UserBlockResponse(BaseModel):
    id: int
    blocker_id: int
    blocked_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class BlockedUserItem(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    headline: Optional[str] = None
    profile_picture: Optional[str] = None

    class Config:
        from_attributes = True

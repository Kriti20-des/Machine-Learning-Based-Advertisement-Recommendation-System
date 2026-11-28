from pydantic import BaseModel, field_serializer
from datetime import datetime, timezone
from typing import Optional, List

class MessageUserResponse(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    profile_picture: Optional[str] = None
    online: bool = False
    last_active: Optional[datetime] = None

    model_config = {"from_attributes": True}

    @field_serializer('last_active')
    def serialize_last_active(self, last_active: Optional[datetime]) -> Optional[str]:
        if last_active is None:
            return None
        if last_active.tzinfo is None:
            last_active = last_active.replace(tzinfo=timezone.utc)
        return last_active.isoformat()

class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    content: str
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}

    @field_serializer('created_at')
    def serialize_created_at(self, created_at: datetime) -> str:
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return created_at.isoformat()

class ConversationResponse(BaseModel):
    id: int
    created_at: datetime
    other_participant: MessageUserResponse
    last_message: Optional[MessageResponse] = None
    unread_count: int = 0
    is_blocked: bool = False

    model_config = {"from_attributes": True}

    @field_serializer('created_at')
    def serialize_created_at(self, created_at: datetime) -> str:
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return created_at.isoformat()

class MessageCreate(BaseModel):
    conversation_id: int
    content: str

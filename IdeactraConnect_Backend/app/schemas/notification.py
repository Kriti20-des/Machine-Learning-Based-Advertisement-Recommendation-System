from pydantic import BaseModel, field_serializer
from datetime import datetime, timezone
from typing import Optional
from app.schemas.messaging import MessageUserResponse

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    sender_id: Optional[int] = None
    type: str
    reference_id: Optional[int] = None
    content: str
    is_read: bool
    created_at: datetime
    sender: Optional[MessageUserResponse] = None

    model_config = {"from_attributes": True}

    @field_serializer('created_at')
    def serialize_created_at(self, created_at: datetime) -> str:
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return created_at.isoformat()


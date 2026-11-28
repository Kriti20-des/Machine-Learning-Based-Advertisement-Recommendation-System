from pydantic import BaseModel
from datetime import datetime, timezone
from typing import Optional
from pydantic import field_serializer


class UserActivityCreate(BaseModel):
    activity_type: str
    related_post_id: Optional[int] = None
    category: Optional[str] = None


class UserActivityResponse(BaseModel):
    id: int
    user_id: int
    activity_type: str
    related_post_id: Optional[int] = None
    category: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}

    @field_serializer('created_at')
    def serialize_created_at(self, created_at: datetime) -> str:
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return created_at.isoformat()
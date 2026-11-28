from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, ConfigDict, field_serializer


# Used when creating a new advertisement
class AdCreate(BaseModel):
    title: str
    description: Optional[str] = None
    content: Optional[str] = None
    category: str
    image_url: Optional[str] = None
    destination_url: Optional[str] = None
    advertiser_name: Optional[str] = None


# Used when updating an advertisement
class AdUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    destination_url: Optional[str] = None
    is_active: Optional[bool] = None


# Used when returning advertisement data
class AdResponse(BaseModel):
    id: int
    advertiser_id: Optional[int] = None

    title: str
    description: Optional[str] = None
    content: Optional[str] = None

    category: str

    image_url: Optional[str] = None
    destination_url: Optional[str] = None

    advertiser_name: Optional[str] = None

    is_active: bool

    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

    @field_serializer("created_at")
    def serialize_created_at(self, created_at: datetime) -> str:
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
        return created_at.isoformat()

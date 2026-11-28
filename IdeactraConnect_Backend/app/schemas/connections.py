from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ConnectionUserResponse(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    profile_picture: Optional[str] = None

    model_config = {"from_attributes": True}

class ConnectionRequestResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    status: str
    created_at: datetime
    sender: ConnectionUserResponse

    model_config = {"from_attributes": True}

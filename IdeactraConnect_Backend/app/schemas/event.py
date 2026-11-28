from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    date: datetime
    location: Optional[str] = None

class EventCreate(EventBase):
    pass

class EventResponse(EventBase):
    id: int
    creator_id: int
    created_at: datetime
    user_rsvp_status: Optional[str] = None # Batayega ki user ne join kiya hai ya interested hai

    class Config:
        from_attributes = True # Pydantic v2 compatibility ke liye (agar v1 hai toh orm_mode = True use kar sakte ho)

class RSVPCreate(BaseModel):
    status: str # "joined" ya "interested"
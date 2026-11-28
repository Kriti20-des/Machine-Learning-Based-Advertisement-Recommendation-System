from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.event import EventCreate, EventResponse, RSVPCreate
from app.services import event_service

router = APIRouter(prefix="/events", tags=["Events"])

@router.post("/", response_model=EventResponse)
def create_new_event(event: EventCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return event_service.create_event(db=db, event=event, user_id=current_user.id)

@router.get("/", response_model=List[EventResponse])
def list_events(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return event_service.get_upcoming_events(db=db, user_id=current_user.id)

@router.post("/{event_id}/rsvp")
def event_rsvp(event_id: int, rsvp: RSVPCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return event_service.rsvp_event(db=db, event_id=event_id, user_id=current_user.id, status=rsvp.status)
from sqlalchemy.orm import Session
from app.models.event import Event, EventAttendee
from app.schemas.event import EventCreate
from datetime import datetime

def create_event(db: Session, event: EventCreate, user_id: int):
    db_event = Event(
        title=event.title,
        description=event.description,
        date=event.date,
        location=event.location,
        creator_id=user_id
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

def get_upcoming_events(db: Session, user_id: int):
    # Sabhi upcoming events laao aur user ka RSVP status bhi check karo
    events = db.query(Event).filter(Event.date >= datetime.utcnow()).all()
    
    result = []
    for event in events:
        # Check if user has joined or marked interested
        attendee = db.query(EventAttendee).filter(
            EventAttendee.event_id == event.id,
            EventAttendee.user_id == user_id
        ).first()
        
        event_data = {
            "id": event.id,
            "title": event.title,
            "description": event.description,
            "date": event.date,
            "location": event.location,
            "creator_id": event.creator_id,
            "created_at": event.created_at,
            "user_rsvp_status": attendee.status if attendee else None
        }
        result.append(event_data)
    return result

def rsvp_event(db: Session, event_id: int, user_id: int, status: str):
    attendee = db.query(EventAttendee).filter(
        EventAttendee.event_id == event_id,
        EventAttendee.user_id == user_id
    ).first()
    
    if attendee:
        attendee.status = status
    else:
        attendee = EventAttendee(user_id=user_id, event_id=event_id, status=status)
        db.add(attendee)
    
    db.commit()
    return {"message": f"Successfully marked as {status}"}
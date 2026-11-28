from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.models.notification import Notification
from app.schemas.notification import NotificationResponse
from app.schemas.messaging import MessageUserResponse
from app.routes.message_routes import manager

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications System"],
)

@router.get("", response_model=List[NotificationResponse], summary="Get all notifications for logged-in user")
def get_my_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notifs = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).all()
    
    # Map sender details
    response_list = []
    for n in notifs:
        sender_res = None
        if n.sender:
            sender_res = MessageUserResponse(
                id=n.sender.id,
                full_name=n.sender.full_name,
                username=n.sender.username,
                headline=n.sender.headline,
                location=n.sender.location,
                profile_picture=n.sender.profile_picture,
                online=manager.is_user_online(n.sender.id),
                last_active=n.sender.last_active
            )
        response_list.append(
            NotificationResponse(
                id=n.id,
                user_id=n.user_id,
                sender_id=n.sender_id,
                type=n.type,
                reference_id=n.reference_id,
                content=n.content,
                is_read=n.is_read,
                created_at=n.created_at,
                sender=sender_res
            )
        )
    return response_list

@router.put("/read", summary="Mark all notifications as read")
def mark_all_notifications_as_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True}, synchronize_session=False)
    db.commit()
    return {"message": "All notifications marked as read"}

@router.put("/{id}/read", summary="Mark single notification as read")
def mark_single_notification_as_read(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    notif = db.query(Notification).filter(
        Notification.id == id,
        Notification.user_id == current_user.id
    ).first()
    
    if not notif:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    notif.is_read = True
    db.commit()
    return {"message": "Notification marked as read"}

@router.get("/unread/count", summary="Get global unread notifications count")
def get_unread_notifications_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    unread_count = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).count()
    return {"unread_count": unread_count}

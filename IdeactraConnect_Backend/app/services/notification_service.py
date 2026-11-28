import re
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.models.notification import Notification
from app.models.user import User

async def create_notification(
    db: Session,
    user_id: int,          # Recipient
    sender_id: Optional[int], # Trigger user
    notif_type: str,       # 'message', 'follower', 'connection_request', 'connection_accept', 'like', 'comment', 'mention', 'profile_view', 'system'
    reference_id: Optional[int],
    content: str
) -> Notification:
    print(f"[NotificationService] Creating '{notif_type}' notification for user {user_id}")
    
    # 1. Create DB notification record
    db_notif = Notification(
        user_id=user_id,
        sender_id=sender_id,
        type=notif_type,
        reference_id=reference_id,
        content=content,
        is_read=False
    )
    db.add(db_notif)
    db.commit()
    db.refresh(db_notif)

    # 2. Populate sender details for the response payload
    sender_details = None
    if sender_id:
        sender_user = db.query(User).filter(User.id == sender_id).first()
        if sender_user:
            # Import manager locally to avoid circular dependencies
            from app.routes.message_routes import manager
            from datetime import timezone
            
            last_active_str = None
            if sender_user.last_active:
                dt = sender_user.last_active
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                last_active_str = dt.isoformat()

            sender_details = {
                "id": sender_user.id,
                "full_name": sender_user.full_name,
                "username": sender_user.username,
                "headline": sender_user.headline,
                "location": sender_user.location,
                "profile_picture": sender_user.profile_picture,
                "online": manager.is_user_online(sender_user.id),
                "last_active": last_active_str
            }

    # 3. Broadcast real-time event via WS if online
    from app.routes.message_routes import manager
    notif_payload = {
        "type": "notification",
        "data": {
            "id": db_notif.id,
            "user_id": db_notif.user_id,
            "sender_id": db_notif.sender_id,
            "type": db_notif.type,
            "reference_id": db_notif.reference_id,
            "content": db_notif.content,
            "is_read": db_notif.is_read,
            "created_at": db_notif.created_at.isoformat(),
            "sender": sender_details
        }
    }
    
    await manager.send_message_to_user(user_id, notif_payload)
    return db_notif

async def handle_mentions(db: Session, sender_id: int, content: str, reference_id: int, is_comment: bool = False):
    usernames = re.findall(r'@([a-zA-Z0-9_]+)', content)
    if not usernames:
        return
    
    sender = db.query(User).filter(User.id == sender_id).first()
    if not sender:
        return
        
    unique_usernames = set(usernames)
    for username in unique_usernames:
        mentioned_user = db.query(User).filter(User.username == username).first()
        if mentioned_user and mentioned_user.id != sender_id:
            place = "comment" if is_comment else "post"
            notif_content = f"{sender.full_name} mentioned you in a {place}."
            await create_notification(
                db=db,
                user_id=mentioned_user.id,
                sender_id=sender_id,
                notif_type="mention",
                reference_id=reference_id,
                content=notif_content
            )

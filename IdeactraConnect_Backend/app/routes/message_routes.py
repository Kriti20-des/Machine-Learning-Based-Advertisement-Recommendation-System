from fastapi import APIRouter, Depends, status, HTTPException, WebSocket
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from datetime import datetime, timezone
from typing import List, Dict, Optional

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.database.db import SessionLocal
from app.models.user import User
from app.models.connection import ConnectionRequest
from app.models.messaging import Conversation, ConversationParticipant, Message
from app.schemas.messaging import ConversationResponse, MessageResponse, MessageUserResponse, MessageCreate
from app.utils.jwt import verify_token

router = APIRouter(
    prefix="/chat",
    tags=["Messaging System"],
)

# ---------------------------------------------------------------------------
# WebSocket Connection Manager
# ---------------------------------------------------------------------------
class ConnectionManager:
    def __init__(self):
        # Maps user_id -> list of active websockets
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        print(f"User connected: {user_id}")
        print(f"[WS] User {user_id} connected. Active connections for user: {len(self.active_connections[user_id])}")

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        print(f"User disconnected: {user_id}")

    def is_user_online(self, user_id: int) -> bool:
        return user_id in self.active_connections

    async def send_message_to_user(self, user_id: int, message: dict):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    print(f"[WS] Failed to send JSON message to user {user_id}: {e}")

    async def broadcast_status(self, user_id: int, online: bool, last_active: Optional[str] = None):
        # Find all users who share conversations with this user to notify them
        db = SessionLocal()
        try:
            # Get all conversation IDs this user is in
            user_convs = db.query(ConversationParticipant.conversation_id).filter(
                ConversationParticipant.user_id == user_id
            ).all()
            conv_ids = [c[0] for c in user_convs]
            if not conv_ids:
                return
            
            # Find all other participants in these conversations
            other_parts = db.query(ConversationParticipant.user_id).filter(
                ConversationParticipant.conversation_id.in_(conv_ids),
                ConversationParticipant.user_id != user_id
            ).distinct().all()
            other_user_ids = [o[0] for o in other_parts]
            
            status_message = {
                "type": "status",
                "user_id": user_id,
                "online": online
            }
            if last_active:
                status_message["last_active"] = last_active
            
            print(f"Presence broadcast sent for user {user_id}: online={online}")
            for peer_id in other_user_ids:
                await self.send_message_to_user(peer_id, status_message)
        except Exception as e:
            print(f"[WS] Error broadcasting status for user {user_id}: {e}")
        finally:
            db.close()

manager = ConnectionManager()

def set_user_online_status(user_id: int, online: bool, last_active_val: Optional[datetime] = None):
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            user.is_online = online
            if last_active_val:
                user.last_active = last_active_val
            db.commit()
            print(f"[Presence] Database sync: User {user_id} is_online={online}, last_active={user.last_active}")
    except Exception as e:
        print(f"Error updating online status/last_active for user {user_id}: {e}")
    finally:
        db.close()

# ---------------------------------------------------------------------------
# REST API Endpoints
# ---------------------------------------------------------------------------

@router.post("/conversation/{user_id}", response_model=ConversationResponse, summary="Create or return existing conversation")
def get_or_create_conversation(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot start a conversation with yourself"
        )

    # Check if blocked
    from app.services import block_service
    if block_service.is_blocked(current_user.id, user_id, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot start a conversation with this user"
        )

    # 1. Verify connection is accepted
    conn = db.query(ConnectionRequest).filter(
        (ConnectionRequest.status == "accepted") & (
            ((ConnectionRequest.requester_id == current_user.id) & (ConnectionRequest.addressee_id == user_id)) |
            ((ConnectionRequest.requester_id == user_id) & (ConnectionRequest.addressee_id == current_user.id))
        )
    ).first()

    if not conn:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can only start conversations with accepted connections"
        )

    # 2. Check for existing conversation
    # Find all conversations the current user is in
    user_convs = db.query(ConversationParticipant.conversation_id).filter(
        ConversationParticipant.user_id == current_user.id
    ).all()
    user_conv_ids = [c[0] for c in user_convs]

    existing_cp = None
    if user_conv_ids:
        existing_cp = db.query(ConversationParticipant).filter(
            ConversationParticipant.conversation_id.in_(user_conv_ids),
            ConversationParticipant.user_id == user_id
        ).first()

    if existing_cp:
        # Return existing conversation
        conv = existing_cp.conversation
    else:
        # Create a new conversation
        conv = Conversation()
        db.add(conv)
        db.commit()
        db.refresh(conv)

        # Add participants
        part_me = ConversationParticipant(conversation_id=conv.id, user_id=current_user.id)
        part_other = ConversationParticipant(conversation_id=conv.id, user_id=user_id)
        db.add(part_me)
        db.add(part_other)
        db.commit()

    # Load other participant details
    other_user = db.query(User).filter(User.id == user_id).first()
    other_user_response = MessageUserResponse(
        id=other_user.id,
        full_name=other_user.full_name,
        username=other_user.username,
        headline=other_user.headline,
        location=other_user.location,
        profile_picture=other_user.profile_picture,
        online=manager.is_user_online(other_user.id),
        last_active=other_user.last_active
    )

    # Get last message
    last_msg = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.created_at.desc()).first()
    last_msg_response = MessageResponse.from_orm(last_msg) if last_msg else None

    # Get unread count
    unread_count = db.query(Message).filter(
        Message.conversation_id == conv.id,
        Message.sender_id != current_user.id,
        Message.is_read == False
    ).count()

    from app.services import block_service
    is_blocked_status = block_service.is_blocked(current_user.id, user_id, db)

    return ConversationResponse(
        id=conv.id,
        created_at=conv.created_at,
        other_participant=other_user_response,
        last_message=last_msg_response,
        unread_count=unread_count,
        is_blocked=is_blocked_status
    )

@router.get("/conversations", response_model=List[ConversationResponse], summary="Get all conversations for logged-in user")
def get_user_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    participants = db.query(ConversationParticipant).filter(
        ConversationParticipant.user_id == current_user.id
    ).all()

    convs_list = []
    for p in participants:
        conv = p.conversation
        # Find other participant
        other_part = db.query(ConversationParticipant).filter(
            ConversationParticipant.conversation_id == conv.id,
            ConversationParticipant.user_id != current_user.id
        ).first()

        if not other_part:
            continue

        other_user = other_part.user
        other_user_response = MessageUserResponse(
            id=other_user.id,
            full_name=other_user.full_name,
            username=other_user.username,
            headline=other_user.headline,
            location=other_user.location,
            profile_picture=other_user.profile_picture,
            online=manager.is_user_online(other_user.id),
            last_active=other_user.last_active
        )

        # Get last message
        last_msg = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.created_at.desc()).first()
        last_msg_response = MessageResponse.from_orm(last_msg) if last_msg else None

        # Get unread count
        unread_count = db.query(Message).filter(
            Message.conversation_id == conv.id,
            Message.sender_id != current_user.id,
            Message.is_read == False
        ).count()

        from app.services import block_service
        is_blocked_status = block_service.is_blocked(current_user.id, other_user.id, db)

        convs_list.append(
            ConversationResponse(
                id=conv.id,
                created_at=conv.created_at,
                other_participant=other_user_response,
                last_message=last_msg_response,
                unread_count=unread_count,
                is_blocked=is_blocked_status
            )
        )

    # Sort conversations by last message created_at desc, then conversation created_at desc
    def get_sort_key(c):
        if c.last_message:
            return c.last_message.created_at
        return c.created_at

    convs_list.sort(key=get_sort_key, reverse=True)
    return convs_list

@router.get("/messages/{conversation_id}", response_model=List[MessageResponse], summary="Get message history for a conversation")
def get_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify participant
    participant = db.query(ConversationParticipant).filter(
        ConversationParticipant.conversation_id == conversation_id,
        ConversationParticipant.user_id == current_user.id
    ).first()

    if not participant:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access this conversation"
        )

    return db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at.asc()).all()

@router.put("/read/{conversation_id}", summary="Mark conversation messages as read")
async def read_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify participant
    participant = db.query(ConversationParticipant).filter(
        ConversationParticipant.conversation_id == conversation_id,
        ConversationParticipant.user_id == current_user.id
    ).first()

    if not participant:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to modify this conversation"
        )

    # Get other participant
    other_part = db.query(ConversationParticipant).filter(
        ConversationParticipant.conversation_id == conversation_id,
        ConversationParticipant.user_id != current_user.id
    ).first()

    # Check unread count and update
    updated_count = db.query(Message).filter(
        Message.conversation_id == conversation_id,
        Message.sender_id != current_user.id,
        Message.is_read == False
    ).update({"is_read": True}, synchronize_session=False)
    db.commit()

    if updated_count > 0 and other_part:
        # Broadcast read receipt to peer
        await manager.send_message_to_user(
            other_part.user_id,
            {
                "type": "read",
                "conversation_id": conversation_id,
                "reader_id": current_user.id
            }
        )

    return {"message": "Messages marked as read"}

@router.get("/unread/count", summary="Get global unread message count for navbar")
def get_global_unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_convs = db.query(ConversationParticipant.conversation_id).filter(
        ConversationParticipant.user_id == current_user.id
    ).all()
    user_conv_ids = [c[0] for c in user_convs]

    if not user_conv_ids:
        return {"unread_count": 0}

    unread_count = db.query(Message).filter(
        Message.conversation_id.in_(user_conv_ids),
        Message.sender_id != current_user.id,
        Message.is_read == False
    ).count()

    return {"unread_count": unread_count}

@router.post("/message", response_model=MessageResponse, summary="Send a message in a conversation")
async def send_message(
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    print(f"[Debug] Message sent: user {current_user.id} -> conv {payload.conversation_id}, content: '{payload.content}'")
    
    # 1. Verify participant in conversation
    participant = db.query(ConversationParticipant).filter(
        ConversationParticipant.conversation_id == payload.conversation_id,
        ConversationParticipant.user_id == current_user.id
    ).first()
    if not participant:
        print(f"[Backend] Error: User {current_user.id} is not a participant in conversation {payload.conversation_id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to send messages to this conversation"
        )

    # 1b. Check if blocked
    other_participant = db.query(ConversationParticipant).filter(
        ConversationParticipant.conversation_id == payload.conversation_id,
        ConversationParticipant.user_id != current_user.id
    ).first()
    
    if other_participant:
        from app.services import block_service
        if block_service.is_blocked(current_user.id, other_participant.user_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot send messages to this user"
            )

    # 2. Save message to database
    try:
        db_message = Message(
            conversation_id=payload.conversation_id,
            sender_id=current_user.id,
            content=payload.content.strip(),
            is_read=False
        )
        db.add(db_message)
        db.commit()
        db.refresh(db_message)
        print(f"[Debug] Message stored: ID={db_message.id}")
    except Exception as e:
        db.rollback()
        # Log exact error
        print(f"[Backend] DB Save Error in send_message: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save message to database: {str(e)}"
        )

    # 3. Find other participants
    participants = db.query(ConversationParticipant).filter(
        ConversationParticipant.conversation_id == payload.conversation_id
    ).all()
    
    # 4. Broadcast via WebSocket to all participants
    message_data = {
        "type": "message",
        "id": db_message.id,
        "conversation_id": db_message.conversation_id,
        "sender_id": db_message.sender_id,
        "content": db_message.content,
        "is_read": db_message.is_read,
        "created_at": db_message.created_at.isoformat()
    }
    
    print(f"[Debug] WebSocket broadcast: {message_data}")
    for p in participants:
        await manager.send_message_to_user(p.user_id, message_data)
        if p.user_id != current_user.id:
            from app.services import notification_service
            await notification_service.create_notification(
                db=db,
                user_id=p.user_id,
                sender_id=current_user.id,
                notif_type="message",
                reference_id=payload.conversation_id,
                content=f"{current_user.full_name} sent you a message."
            )
        
    return db_message

# ---------------------------------------------------------------------------
# WebSocket Handler
# ---------------------------------------------------------------------------
@router.websocket("/ws/chat/{user_id}")
async def chat_websocket_endpoint(
    websocket: WebSocket,
    user_id: int,
    token: Optional[str] = None
):
    if not token:
        token = websocket.query_params.get("token")
        
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    # Decode and validate JWT token
    try:
        payload = verify_token(token)
        token_user_id = int(payload.get("sub"))
        if token_user_id != user_id:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await manager.connect(websocket, user_id)
    set_user_online_status(user_id, True)
    print(f"WebSocket Connected: User {user_id}")
    print(f"User Online: {user_id}")

    # Broadcast that user is online
    await manager.broadcast_status(user_id, online=True)

    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type")

            if msg_type == "typing":
                conversation_id = data.get("conversation_id")
                is_typing = data.get("is_typing", False)
                if not conversation_id:
                    continue
                # Find other participant in conversation
                db = SessionLocal()
                try:
                    peer = db.query(ConversationParticipant).filter(
                        ConversationParticipant.conversation_id == conversation_id,
                        ConversationParticipant.user_id != user_id
                    ).first()
                    if peer:
                        await manager.send_message_to_user(
                            peer.user_id,
                            {
                                "type": "typing",
                                "conversation_id": conversation_id,
                                "sender_id": user_id,
                                "is_typing": is_typing
                            }
                        )
                finally:
                    db.close()
    except Exception as e:
        print(f"[WS] Exception for user {user_id}: {e}")
    finally:
        manager.disconnect(websocket, user_id)
        print(f"WebSocket Disconnected: User {user_id}")
        if not manager.is_user_online(user_id):
            now_utc = datetime.now(timezone.utc)
            set_user_online_status(user_id, False, last_active_val=now_utc)
            print(f"User Offline: {user_id}")
            # Broadcast user offline
            await manager.broadcast_status(
                user_id,
                online=False,
                last_active=now_utc.isoformat()
            )

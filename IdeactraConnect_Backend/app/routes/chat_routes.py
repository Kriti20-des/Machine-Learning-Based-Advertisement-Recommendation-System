from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse, ChatHistoryItem
from app.services import chat_service

router = APIRouter(
    prefix="/chat",
    tags=["Career Chatbot"],
)

@router.post("", response_model=ChatResponse, status_code=status.HTTP_200_OK, summary="Send a message to the Career Assistant AI")
def send_chat_message(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reply = chat_service.process_chat(
        user_id=current_user.id,
        message=payload.message,
        db=db
    )
    return ChatResponse(reply=reply)

@router.get("/history", response_model=List[ChatHistoryItem], summary="Get chat history for the logged-in user")
def get_user_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return chat_service.get_chat_history(
        user_id=current_user.id,
        db=db
    )

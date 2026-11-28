from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.user_block import UserBlockResponse, BlockedUserItem
from app.services import block_service

router = APIRouter(
    prefix="/blocks",
    tags=["Blocking System"],
)

@router.post("/block/{user_id}", response_model=UserBlockResponse, status_code=status.HTTP_201_CREATED, summary="Block a user")
def block_a_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        return block_service.block_user(
            blocker_id=current_user.id,
            blocked_id=user_id,
            db=db
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while blocking: {str(e)}"
        )

@router.post("/unblock/{user_id}", summary="Unblock a user")
def unblock_a_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        block_service.unblock_user(
            blocker_id=current_user.id,
            blocked_id=user_id,
            db=db
        )
        return {"message": "User unblocked successfully"}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while unblocking: {str(e)}"
        )

@router.get("", response_model=List[BlockedUserItem], summary="Get list of users blocked by current user")
def get_my_blocked_list(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        blocked_users = block_service.get_blocked_list(
            blocker_id=current_user.id,
            db=db
        )
        # Map User models to BlockedUserItem schema format
        return [
            BlockedUserItem(
                id=u.id,
                full_name=u.full_name,
                username=u.username,
                headline=u.headline,
                profile_picture=u.profile_picture
            )
            for u in blocked_users
        ]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while retrieving blocked list: {str(e)}"
        )

from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status
from typing import List

from app.models.user import User
from app.models.user_block import UserBlock
from app.models.connection import ConnectionRequest
from app.models.follow import Follow

def block_user(blocker_id: int, blocked_id: int, db: Session) -> UserBlock:
    if blocker_id == blocked_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot block yourself"
        )

    # 1. Verify target user exists
    blocked_user = db.query(User).filter(User.id == blocked_id).first()
    if not blocked_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User to block not found"
        )

    # 2. Check if already blocked
    existing_block = db.query(UserBlock).filter(
        UserBlock.blocker_id == blocker_id,
        UserBlock.blocked_id == blocked_id
    ).first()

    if existing_block:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already blocked this user"
        )

    # 3. Delete any connection request or connection between them
    db.query(ConnectionRequest).filter(
        or_(
            (ConnectionRequest.requester_id == blocker_id) & (ConnectionRequest.addressee_id == blocked_id),
            (ConnectionRequest.requester_id == blocked_id) & (ConnectionRequest.addressee_id == blocker_id)
        )
    ).delete(synchronize_session=False)

    # 4. Delete follow relationships in both directions
    db.query(Follow).filter(
        or_(
            (Follow.follower_id == blocker_id) & (Follow.following_id == blocked_id),
            (Follow.follower_id == blocked_id) & (Follow.following_id == blocker_id)
        )
    ).delete(synchronize_session=False)

    # 5. Create new block record
    new_block = UserBlock(
        blocker_id=blocker_id,
        blocked_id=blocked_id
    )
    db.add(new_block)
    db.commit()
    db.refresh(new_block)

    return new_block

def unblock_user(blocker_id: int, blocked_id: int, db: Session) -> bool:
    block_record = db.query(UserBlock).filter(
        UserBlock.blocker_id == blocker_id,
        UserBlock.blocked_id == blocked_id
    ).first()

    if not block_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Block record not found"
        )

    db.delete(block_record)
    db.commit()
    return True

def has_blocked(blocker_id: int, blocked_id: int, db: Session) -> bool:
    """Returns True if blocker_id blocked blocked_id"""
    exists = db.query(UserBlock).filter(
        UserBlock.blocker_id == blocker_id,
        UserBlock.blocked_id == blocked_id
    ).first()
    return exists is not None

def is_blocked(user_a: int, user_b: int, db: Session) -> bool:
    """Returns True if user_a has blocked user_b OR user_b has blocked user_a"""
    exists = db.query(UserBlock).filter(
        or_(
            (UserBlock.blocker_id == user_a) & (UserBlock.blocked_id == user_b),
            (UserBlock.blocker_id == user_b) & (UserBlock.blocked_id == user_a)
        )
    ).first()
    return exists is not None

def get_blocked_list(blocker_id: int, db: Session) -> List[User]:
    """Retrieve all users blocked by blocker_id"""
    blocks = db.query(UserBlock).filter(UserBlock.blocker_id == blocker_id).all()
    blocked_user_ids = [b.blocked_id for b in blocks]
    if not blocked_user_ids:
        return []
    return db.query(User).filter(User.id.in_(blocked_user_ids)).all()

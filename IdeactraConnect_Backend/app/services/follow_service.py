from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import List

from app.models.user import User
from app.models.follow import Follow

def follow_user(follower_id: int, following_id: int, db: Session) -> dict:
    if follower_id == following_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot follow yourself"
        )
        
    # Check if target exists
    target = db.query(User).filter(User.id == following_id).first()
    if not target:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Target user not found"
        )
        
    # Check existing relation
    existing = db.query(Follow).filter(
        Follow.follower_id == follower_id,
        Follow.following_id == following_id
    ).first()
    
    if existing:
        return {"follower_id": follower_id, "following_id": following_id, "is_following": True}
        
    follow = Follow(follower_id=follower_id, following_id=following_id)
    db.add(follow)
    db.commit()
    
    return {"follower_id": follower_id, "following_id": following_id, "is_following": True}

def unfollow_user(follower_id: int, following_id: int, db: Session) -> dict:
    follow = db.query(Follow).filter(
        Follow.follower_id == follower_id,
        Follow.following_id == following_id
    ).first()
    
    if not follow:
        return {"follower_id": follower_id, "following_id": following_id, "is_following": False}
        
    db.delete(follow)
    db.commit()
    
    return {"follower_id": follower_id, "following_id": following_id, "is_following": False}

def get_followers(user_id: int, db: Session) -> List[User]:
    # Users who follow this user_id
    followers = db.query(User).join(
        Follow, Follow.follower_id == User.id
    ).filter(
        Follow.following_id == user_id
    ).all()
    return followers

def get_following(user_id: int, db: Session) -> List[User]:
    # Users whom this user_id is following
    following = db.query(User).join(
        Follow, Follow.following_id == User.id
    ).filter(
        Follow.follower_id == user_id
    ).all()
    return following

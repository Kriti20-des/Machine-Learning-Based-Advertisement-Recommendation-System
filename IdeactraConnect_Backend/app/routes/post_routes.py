from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.post import PostCreate, PostResponse, CommentCreate, CommentResponse
from app.services import post_service

router = APIRouter(
    prefix="/posts",
    tags=["Posts System"],
)

@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED, summary="Create a new post")
async def create_a_post(
    payload: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return await post_service.create_post(
        user_id=current_user.id,
        content=payload.content,
        image_url=payload.image_url,
        category=payload.category,
        db=db
    )

@router.get("", response_model=List[PostResponse], summary="Retrieve all feed posts")
def get_feed_posts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return post_service.get_posts(current_user_id=current_user.id, db=db)

@router.get("/saved", response_model=List[PostResponse], summary="Retrieve all saved posts")
def get_saved_posts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return post_service.get_saved_posts(current_user_id=current_user.id, db=db)

@router.get("/{post_id}", response_model=PostResponse, summary="Get details of a single post")
def get_single_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return post_service.get_post_by_id(post_id=post_id, current_user_id=current_user.id, db=db)

@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete own post")
def delete_a_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post_service.delete_post(post_id=post_id, user_id=current_user.id, db=db)
    return None

@router.post("/{post_id}/like", status_code=status.HTTP_200_OK, summary="Like a post")
async def like_a_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    await post_service.like_post(post_id=post_id, user_id=current_user.id, db=db)
    return {"message": "Post liked successfully"}

@router.post("/{post_id}/save", status_code=status.HTTP_200_OK, summary="Save a post")
async def save_a_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    await post_service.save_post(post_id=post_id, user_id=current_user.id, db=db)
    return {"message": "Post saved successfully"}

@router.delete("/{post_id}/save", status_code=status.HTTP_200_OK, summary="Unsave a post")
def unsave_a_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post_service.unsave_post(post_id=post_id, user_id=current_user.id, db=db)
    return {"message": "Post unsaved successfully"}

@router.delete("/{post_id}/like", status_code=status.HTTP_200_OK, summary="Unlike a post")
def unlike_a_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    post_service.unlike_post(post_id=post_id, user_id=current_user.id, db=db)
    return {"message": "Post unliked successfully"}

@router.post("/{post_id}/comment", response_model=CommentResponse, status_code=status.HTTP_201_CREATED, summary="Add a comment to a post")
async def add_comment_to_post(
    post_id: int,
    payload: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return await post_service.create_comment(
        post_id=post_id,
        user_id=current_user.id,
        content=payload.content,
        db=db
    )

@router.get("/{post_id}/comments", response_model=List[CommentResponse], summary="Get all comments on a post")
def get_post_comments(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return post_service.get_comments(post_id=post_id, db=db)

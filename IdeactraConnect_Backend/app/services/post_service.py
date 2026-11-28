from app.services.category_service import predict_category
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import List, Optional
from datetime import datetime

from app.models.post import Post, PostLike, PostComment, SavedPost
from app.models.user_activity import UserActivity
from app.models.user import User

def _map_author(author: User) -> dict:
    return {
        "id": author.id,
        "full_name": author.full_name,
        "profile_picture": author.profile_picture
    }

def _map_post(post: Post, current_user_id: int, db: Session) -> dict:
    likes_count = db.query(PostLike).filter(PostLike.post_id == post.id).count()
    comments_count = db.query(PostComment).filter(PostComment.post_id == post.id).count()
    is_liked = db.query(PostLike).filter(
        PostLike.post_id == post.id,
        PostLike.user_id == current_user_id
    ).first() is not None
    is_saved = db.query(SavedPost).filter(
        SavedPost.post_id == post.id,
        SavedPost.user_id == current_user_id
    ).first() is not None

    return {
        "id": post.id,
        "author": _map_author(post.author),
        "content": post.content,
        "image_url": post.image_url,
        "category": post.category,
        "likes_count": likes_count,
        "comments_count": comments_count,
        "is_liked": is_liked,
        "is_saved": is_saved,
        "created_at": post.created_at
    }
    

def _log_user_activity(
    db: Session,
    user_id: int,
    post_id: int,
    activity_type: str,
):
    activity = UserActivity(
        user_id=user_id,
        post_id=post_id,
        activity_type=activity_type,
    )

    db.add(activity)
    

async def create_post(
    user_id: int,
    content: str,
    image_url: Optional[str],
    category: Optional[str] = None,
    db: Session = None
) -> dict:

    if not category:
        category = predict_category(content)

    post = Post(
        user_id=user_id,
        content=content,
        image_url=image_url,
        category=category
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    
    # Trigger mentions notification
    from app.services.notification_service import handle_mentions
    await handle_mentions(db, sender_id=user_id, content=content, reference_id=post.id, is_comment=False)
    
    return _map_post(post, user_id, db)

def get_posts(current_user_id: int, db: Session) -> List[dict]:
    # Return newest first, excluding blocked/blocking users
    from app.models.user_block import UserBlock
    blocked_subquery = db.query(UserBlock.blocked_id).filter(UserBlock.blocker_id == current_user_id)
    blocking_subquery = db.query(UserBlock.blocker_id).filter(UserBlock.blocked_id == current_user_id)
    
    posts = db.query(Post).filter(
        ~Post.user_id.in_(blocked_subquery),
        ~Post.user_id.in_(blocking_subquery)
    ).order_by(Post.created_at.desc()).all()
    
    return [_map_post(p, current_user_id, db) for p in posts]

def get_post_by_id(post_id: int, current_user_id: int, db: Session) -> dict:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    return _map_post(post, current_user_id, db)

def delete_post(post_id: int, user_id: int, db: Session) -> bool:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    if post.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this post"
        )
    db.delete(post)
    db.commit()
    return True

async def like_post(post_id: int, user_id: int, db: Session) -> bool:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )

    existing = db.query(PostLike).filter(
        PostLike.post_id == post_id,
        PostLike.user_id == user_id
    ).first()

    if not existing:
        like = PostLike(
          user_id=user_id,
          post_id=post_id,
        )

        db.add(like)

        _log_user_activity(
         db=db,
         user_id=user_id,
         post_id=post_id,
         activity_type="like",
        )

        db.commit()

        # Log this as real user activity, if the post has a category
        if post.category:
            from app.models.user_activity import UserActivity
            activity = UserActivity(
                user_id=user_id,
                activity_type="post_like",
                related_post_id=post_id,
                category=post.category
            )
            db.add(activity)
            db.commit()
        
        # Trigger notification
        if post.user_id != user_id:
            from app.services.notification_service import create_notification
            user_me = db.query(User).filter(User.id == user_id).first()
            await create_notification(
                db=db,
                user_id=post.user_id,
                sender_id=user_id,
                notif_type="like",
                reference_id=post_id,
                content=f"{user_me.full_name} liked your post."
            )
    return True

def unlike_post(post_id: int, user_id: int, db: Session) -> bool:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    like = db.query(PostLike).filter(
        PostLike.post_id == post_id,
        PostLike.user_id == user_id
    ).first()
    
    if like:
        db.delete(like)
        db.commit()
    return True

async def save_post(post_id: int, user_id: int, db: Session) -> bool:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    existing = db.query(SavedPost).filter(
        SavedPost.post_id == post_id,
        SavedPost.user_id == user_id
    ).first()
    
    if not existing:
        saved_post = SavedPost(
          user_id=user_id,
          post_id=post_id,
        )

        db.add(saved_post)
        db.commit()
    return True

def unsave_post(post_id: int, user_id: int, db: Session) -> bool:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    saved_post = db.query(SavedPost).filter(
        SavedPost.post_id == post_id,
        SavedPost.user_id == user_id
    ).first()
    
    if saved_post:
        db.delete(saved_post)
        db.commit()
    return True

def get_saved_posts(current_user_id: int, db: Session) -> List[dict]:
    saved_posts = db.query(SavedPost).filter(
        SavedPost.user_id == current_user_id
    ).order_by(SavedPost.created_at.desc()).all()
    
    return [_map_post(saved_post.post, current_user_id, db) for saved_post in saved_posts]

async def create_comment(post_id: int, user_id: int, content: str, db: Session) -> dict:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    comment = PostComment(user_id=user_id, post_id=post_id, content=content)
    db.add(comment)
   
    _log_user_activity(
     db=db,
     user_id=user_id,
     post_id=post_id,
     activity_type="comment",
    )
    db.commit()
    db.refresh(comment)
    
    # Trigger notification to post author (if not self)
    if post.user_id != user_id:
        from app.services.notification_service import create_notification
        user_me = db.query(User).filter(User.id == user_id).first()
        await create_notification(
            db=db,
            user_id=post.user_id,
            sender_id=user_id,
            notif_type="comment",
            reference_id=post_id,
            content=f"{user_me.full_name} commented on your post."
        )
        
    # Trigger mentions in comment
    from app.services.notification_service import handle_mentions
    await handle_mentions(db, sender_id=user_id, content=content, reference_id=post_id, is_comment=True)
    
    return {
        "id": comment.id,
        "author": _map_author(comment.user),
        "content": comment.content,
        "created_at": comment.created_at
    }

def get_comments(post_id: int, db: Session) -> List[dict]:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    comments = db.query(PostComment).filter(
        PostComment.post_id == post_id
    ).order_by(PostComment.created_at.asc()).all()
    
    return [{
        "id": c.id,
        "author": _map_author(c.user),
        "content": c.content,
        "created_at": c.created_at
    } for c in comments]

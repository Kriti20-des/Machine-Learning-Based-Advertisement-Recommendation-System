from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class AuthorSchema(BaseModel):
    id: int
    full_name: str
    profile_picture: Optional[str] = None

    class Config:
        from_attributes = True

class CommentCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=1000)

class CommentResponse(BaseModel):
    id: int
    author: AuthorSchema
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

class PostCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)
    image_url: Optional[str] = None
    category: Optional[str] = None

class PostResponse(BaseModel):
    id: int
    author: AuthorSchema
    content: str
    image_url: Optional[str] = None
    category: Optional[str] = None
    likes_count: int
    comments_count: int
    is_liked: bool = False
    created_at: datetime

    class Config:
        from_attributes = True

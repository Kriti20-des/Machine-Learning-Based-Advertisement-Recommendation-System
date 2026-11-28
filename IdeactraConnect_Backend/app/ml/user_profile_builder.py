
from sqlalchemy.orm import Session

from app.models.post import Post
from app.models.user_activity import UserActivity

from app.ml.embedding_service import generate_embedding


def build_user_embedding(
    user_id: int,
    db: Session,
):
    """
    Build a semantic embedding representing
    a user's interests.
    """

    activities = (
        db.query(UserActivity, Post)
        .join(Post, UserActivity.post_id == Post.id)
        .filter(UserActivity.user_id == user_id)
        .all()
    )

    if not activities:
        return generate_embedding("")


    texts = []

    for _, post in activities:

        content = post.content or ""

        if post.category:
            content += f" {post.category}"

        texts.append(content)

    profile_text = "\n".join(texts)



    embedding = generate_embedding(profile_text)

    

    return embedding
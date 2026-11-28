from sqlalchemy.orm import Session

from app.models.ad import Ad

from app.ml.embedding_service import calculate_similarity
import numpy as np
from app.ml.user_profile_builder import (
    build_user_embedding,
)


def rank_ads_for_user(
    user_id: int,
    db: Session,
    limit: int = 5,
):
    """
    Rank advertisements using semantic similarity.
    """
    
    
    user_embedding = build_user_embedding(
        user_id=user_id,
        db=db,
    )



    ads = (
        db.query(Ad)
        .filter(Ad.is_active == True)
        .all()
    )
    

    scored_ads = []

    for ad in ads:

        if ad.embedding:
            ad_embedding = np.array(ad.embedding)
        else:
            score = 0
            scored_ads.append((score, ad))
            continue

        score = calculate_similarity(
            user_embedding,
            ad_embedding,
        )
        print("=" * 60)
        print(f"Ad ID: {ad.id}")
        print(f"Title : {ad.title}")
        print(f"Score : {score:.4f}")
        print("=" * 60)

        scored_ads.append(
            (score, ad)
        )

    scored_ads.sort(
        key=lambda x: x[0],
        reverse=True,
    )

    return [
        ad
        for score, ad in scored_ads[:limit]
    ]
    
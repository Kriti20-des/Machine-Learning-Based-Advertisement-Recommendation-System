from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.ad import Ad
from app.schemas.ad import AdCreate, AdUpdate
from app.services.category_service import predict_category
from app.ml.embedding_service import generate_embedding


def create_ad(
    advertiser_id: int,
    payload: AdCreate,
    db: Session,
) -> Ad:

    # Automatically detect advertisement category
    category = predict_category(
        f"{payload.title} {payload.description}"
    )
    embedding = generate_embedding(
         f"{payload.title} {payload.description}"
    ).tolist()

    ad = Ad(
        advertiser_id=advertiser_id,
        title=payload.title,
        description=payload.description,
        category=category,
        image_url=payload.image_url,
        destination_url=payload.destination_url,
        embedding=embedding,
    )

    db.add(ad)
    db.commit()
    db.refresh(ad)

    return ad


def get_all_ads(db: Session):
    return db.query(Ad).all()


def get_ad_by_id(ad_id: int, db: Session):

    ad = db.query(Ad).filter(Ad.id == ad_id).first()

    if not ad:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Advertisement not found"
        )

    return ad


def update_ad(
    ad_id: int,
    advertiser_id: int,
    payload: AdUpdate,
    db: Session
):

    ad = db.query(Ad).filter(Ad.id == ad_id).first()

    if not ad:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Advertisement not found"
        )

    if ad.advertiser_id != advertiser_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not allowed to update this advertisement."
        )

    update_data = payload.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(ad, key, value)

    db.commit()
    db.refresh(ad)

    return ad


def delete_ad(
    ad_id: int,
    advertiser_id: int,
    db: Session
):

    ad = db.query(Ad).filter(Ad.id == ad_id).first()

    if not ad:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Advertisement not found"
        )

    if ad.advertiser_id != advertiser_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not allowed to delete this advertisement."
        )

    db.delete(ad)
    db.commit()

    return True
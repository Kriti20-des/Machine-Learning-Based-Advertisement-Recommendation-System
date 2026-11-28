from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.database.current_user import get_current_user
from app.models.user import User

from app.schemas.ad import (
    AdCreate,
    AdUpdate,
    AdResponse,
)

from app.services import ad_service
from app.services import recommendation_service
from app.services.subscription_service import get_active_subscription


router = APIRouter(
    prefix="/ads",
    tags=["Advertisements"],
)


@router.post(
    "",
    response_model=AdResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ad(
    payload: AdCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    subscription = get_active_subscription(
        db=db,
        user_id=current_user.id,
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please purchase an advertisement plan first."
        )

    return ad_service.create_ad(
        advertiser_id=current_user.id,
        payload=payload,
        db=db
    )


@router.get(
    "",
    response_model=list[AdResponse]
)
def get_all_ads(
    db: Session = Depends(get_db),
):
    return ad_service.get_all_ads(db)


@router.get(
    "/for-me",
    response_model=list[AdResponse],
)
def get_my_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return recommendation_service.get_recommended_ads(
        user_id=current_user.id,
        db=db,
    )


@router.get(
    "/{ad_id}",
    response_model=AdResponse
)
def get_ad_by_id(
    ad_id: int,
    db: Session = Depends(get_db),
):
    return ad_service.get_ad_by_id(
        ad_id=ad_id,
        db=db
    )


@router.put(
    "/{ad_id}",
    response_model=AdResponse
)
def update_ad(
    ad_id: int,
    payload: AdUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return ad_service.update_ad(
        ad_id=ad_id,
        advertiser_id=current_user.id,
        payload=payload,
        db=db
    )


@router.delete(
    "/{ad_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_ad(
    ad_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ad_service.delete_ad(
        ad_id=ad_id,
        advertiser_id=current_user.id,
        db=db
    )

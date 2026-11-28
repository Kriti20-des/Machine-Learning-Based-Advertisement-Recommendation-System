from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.advertisement_subscription import (
    AdvertisementSubscriptionCreate,
    AdvertisementSubscriptionResponse,
)
from app.services.subscription_service import (
    create_subscription,
    get_active_subscription,
)

router = APIRouter(
    prefix="/subscriptions",
    tags=["Advertisement Subscription"],
)


@router.get(
    "/me",
    response_model=AdvertisementSubscriptionResponse | None,
)
def get_my_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_active_subscription(db, current_user.id)


@router.post(
    "/purchase",
    response_model=AdvertisementSubscriptionResponse,
)
def purchase_subscription(
    subscription: AdvertisementSubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_subscription(
        db=db,
        user_id=current_user.id,
        plan_name=subscription.plan_name,
    )
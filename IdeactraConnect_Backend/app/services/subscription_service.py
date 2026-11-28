from datetime import datetime

from sqlalchemy.orm import Session

from app.models.advertisement_subscription import AdvertisementSubscription


def get_active_subscription(db: Session, user_id: int):
    return (
        db.query(AdvertisementSubscription)
        .filter(
            AdvertisementSubscription.user_id == user_id,
            AdvertisementSubscription.status == "active",
        )
        .first()
    )


def create_subscription(db: Session, user_id: int, plan_name: str):
    subscription = AdvertisementSubscription(
        user_id=user_id,
        plan_name=plan_name,
        status="active",
        start_date=datetime.utcnow(),
        end_date=None,
    )

    db.add(subscription)
    db.commit()
    db.refresh(subscription)

    return subscription
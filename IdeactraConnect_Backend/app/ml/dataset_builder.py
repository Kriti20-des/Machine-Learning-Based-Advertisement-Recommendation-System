from sqlalchemy.orm import Session

from app.models.user import User
from app.models.ad import Ad

from app.ml.feature_engineering import (
    build_user_features,
    build_ad_features,
    build_pair_features,
)


def build_training_dataset(db: Session):
    """
    Build ML dataset from database.
    """

    dataset = []

    users = db.query(User).all()

    ads = (
        db.query(Ad)
        .filter(Ad.is_active == True)
        .all()
    )

    for user in users:

        user_features = build_user_features(
            user.id,
            db,
        )

        for ad in ads:

            ad_features = build_ad_features(
                ad.id,
                db,
            )

            pair_features = build_pair_features(
                user.id,
                ad.id,
                db,
            )

            row = {

                "user_id": user.id,

                "ad_id": ad.id,

                **user_features,

                **ad_features,

                **pair_features,

            }

            dataset.append(row)

    return dataset
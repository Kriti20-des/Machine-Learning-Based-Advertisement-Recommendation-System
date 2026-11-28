"""
Impression Service

This service records advertisement impressions.

An impression is created whenever an advertisement
is displayed to a user, regardless of whether the
user clicks on it.
"""

from sqlalchemy.orm import Session

from app.models.ad_impression import AdImpression


def record_impressions(
    user_id: int,
    ad_ids: list[int],
    db: Session,
):
    """
    Store one impression for each displayed advertisement.
    """

    impressions = []

    for ad_id in ad_ids:
        impressions.append(
            AdImpression(
                user_id=user_id,
                ad_id=ad_id,
            )
        )

    db.add_all(impressions)
    db.commit()
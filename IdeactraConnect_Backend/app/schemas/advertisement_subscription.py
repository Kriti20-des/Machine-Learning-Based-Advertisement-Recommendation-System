from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AdvertisementSubscriptionBase(BaseModel):
    plan_name: str


class AdvertisementSubscriptionCreate(AdvertisementSubscriptionBase):
    pass


class AdvertisementSubscriptionResponse(AdvertisementSubscriptionBase):
    id: int
    user_id: int
    status: str
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
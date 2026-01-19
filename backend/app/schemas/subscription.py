import uuid
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel


class SubscriptionFeatures(BaseModel):
    unlimited_whatsapp: bool = False
    priority_support: bool = False
    analytics_dashboard: bool = False
    api_access: bool = False
    max_reminders: int = 100
    max_bulk_messages: int = 10


class SubscriptionResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    plan_type: str
    start_date: date
    end_date: Optional[date] = None
    is_active: bool
    features: dict
    days_remaining: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SubscriptionCreate(BaseModel):
    plan_type: str
    end_date: Optional[date] = None
    features: Optional[dict] = None

import uuid
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.reminder import ReminderStatus


class ReminderBase(BaseModel):
    appointment_date: date
    school_name: str = Field(..., min_length=1, max_length=255)
    student_name: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1)
    whatsapp_number: str = Field(..., pattern=r"^\+?[1-9]\d{1,14}$")
    notify_before_days: int = Field(default=1, ge=0, le=30)
    notes: Optional[str] = None


class ReminderCreate(ReminderBase):
    send_immediately: bool = False


class ReminderUpdate(BaseModel):
    appointment_date: Optional[date] = None
    school_name: Optional[str] = None
    student_name: Optional[str] = None
    message: Optional[str] = None
    whatsapp_number: Optional[str] = None
    notify_before_days: Optional[int] = None
    notes: Optional[str] = None
    status: Optional[ReminderStatus] = None


class ReminderResponse(ReminderBase):
    id: uuid.UUID
    user_id: uuid.UUID
    status: ReminderStatus
    sent_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ReminderListResponse(BaseModel):
    items: List[ReminderResponse]
    total: int
    page: int
    per_page: int

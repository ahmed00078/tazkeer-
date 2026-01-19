import uuid
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.ticket import TicketStatus


class TicketBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    client_name: str = Field(..., min_length=1, max_length=255)
    appointment_date: date
    notes: Optional[str] = None


class TicketCreate(TicketBase):
    pass


class TicketUpdate(BaseModel):
    title: Optional[str] = None
    client_name: Optional[str] = None
    appointment_date: Optional[date] = None
    notes: Optional[str] = None
    status: Optional[TicketStatus] = None


class TicketResponse(TicketBase):
    id: uuid.UUID
    user_id: uuid.UUID
    status: TicketStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TicketListResponse(BaseModel):
    items: List[TicketResponse]
    total: int
    page: int
    per_page: int

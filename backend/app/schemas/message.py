import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.message import MessageStatus


class RecipientSchema(BaseModel):
    phone_number: str
    name: Optional[str] = None
    variables: Optional[dict] = None


class BulkMessageBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    message_template: str = Field(..., min_length=1)


class BulkMessageCreate(BulkMessageBase):
    recipients: List[RecipientSchema] = []
    scheduled_at: Optional[datetime] = None


class BulkMessageUpdate(BaseModel):
    title: Optional[str] = None
    message_template: Optional[str] = None
    recipients: Optional[List[RecipientSchema]] = None
    scheduled_at: Optional[datetime] = None


class BulkMessageResponse(BulkMessageBase):
    id: uuid.UUID
    user_id: uuid.UUID
    recipients: List[dict]
    status: MessageStatus
    sent_count: int
    failed_count: int
    scheduled_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BulkMessageListResponse(BaseModel):
    items: List[BulkMessageResponse]
    total: int
    page: int
    per_page: int


class SendBulkMessageRequest(BaseModel):
    message_id: uuid.UUID

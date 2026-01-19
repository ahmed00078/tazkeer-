import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.models.whatsapp import WhatsAppStatus


class WhatsAppAccountResponse(BaseModel):
    id: uuid.UUID
    phone_number: Optional[str] = None
    status: WhatsAppStatus
    last_connected_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class WhatsAppConnectRequest(BaseModel):
    pass


class WhatsAppQRCodeResponse(BaseModel):
    qr_code: str
    expires_at: datetime


class WhatsAppStatusResponse(BaseModel):
    is_connected: bool
    phone_number: Optional[str] = None
    last_connected_at: Optional[datetime] = None
    status: WhatsAppStatus


class WhatsAppSendMessageRequest(BaseModel):
    phone_number: str
    message: str


class WhatsAppSendMessageResponse(BaseModel):
    success: bool
    message_id: Optional[str] = None
    error: Optional[str] = None

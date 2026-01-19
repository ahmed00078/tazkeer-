import uuid
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class MessageTemplateBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)
    variables: List[str] = []


class MessageTemplateCreate(MessageTemplateBase):
    pass


class MessageTemplateUpdate(BaseModel):
    name: Optional[str] = None
    content: Optional[str] = None
    variables: Optional[List[str]] = None


class MessageTemplateResponse(MessageTemplateBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MessageTemplateListResponse(BaseModel):
    items: List[MessageTemplateResponse]
    total: int

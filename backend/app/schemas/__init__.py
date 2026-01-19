# Schemas package
from app.schemas.user import UserCreate, UserUpdate, UserResponse, PasswordUpdate
from app.schemas.auth import Token, TokenData, LoginRequest, RegisterRequest
from app.schemas.reminder import ReminderCreate, ReminderUpdate, ReminderResponse, ReminderListResponse
from app.schemas.whatsapp import (
    WhatsAppAccountResponse, 
    WhatsAppConnectRequest, 
    WhatsAppQRCodeResponse,
    WhatsAppStatusResponse,
    WhatsAppSendMessageRequest,
    WhatsAppSendMessageResponse
)
from app.schemas.message import (
    BulkMessageCreate, 
    BulkMessageUpdate, 
    BulkMessageResponse, 
    BulkMessageListResponse,
    RecipientSchema
)
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, TicketListResponse
from app.schemas.subscription import SubscriptionResponse, SubscriptionCreate, SubscriptionFeatures
from app.schemas.dashboard import DashboardStats, DashboardStatsResponse, ActivityLogItem, ReminderChartData
from app.schemas.template import (
    MessageTemplateCreate, 
    MessageTemplateUpdate, 
    MessageTemplateResponse, 
    MessageTemplateListResponse
)

__all__ = [
    # User
    "UserCreate", "UserUpdate", "UserResponse", "PasswordUpdate",
    # Auth
    "Token", "TokenData", "LoginRequest", "RegisterRequest",
    # Reminder
    "ReminderCreate", "ReminderUpdate", "ReminderResponse", "ReminderListResponse",
    # WhatsApp
    "WhatsAppAccountResponse", "WhatsAppConnectRequest", "WhatsAppQRCodeResponse",
    "WhatsAppStatusResponse", "WhatsAppSendMessageRequest", "WhatsAppSendMessageResponse",
    # Message
    "BulkMessageCreate", "BulkMessageUpdate", "BulkMessageResponse", 
    "BulkMessageListResponse", "RecipientSchema",
    # Ticket
    "TicketCreate", "TicketUpdate", "TicketResponse", "TicketListResponse",
    # Subscription
    "SubscriptionResponse", "SubscriptionCreate", "SubscriptionFeatures",
    # Dashboard
    "DashboardStats", "DashboardStatsResponse", "ActivityLogItem", "ReminderChartData",
    # Template
    "MessageTemplateCreate", "MessageTemplateUpdate", "MessageTemplateResponse", 
    "MessageTemplateListResponse",
]

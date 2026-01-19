from fastapi import APIRouter
from app.api.v1 import auth, users, reminders, tickets, subscriptions, dashboard, whatsapp, messages, templates


api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(reminders.router)
api_router.include_router(tickets.router)
api_router.include_router(subscriptions.router)
api_router.include_router(dashboard.router)
api_router.include_router(whatsapp.router)
api_router.include_router(messages.router)
api_router.include_router(templates.router)

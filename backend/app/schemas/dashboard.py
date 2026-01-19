from datetime import datetime
from typing import List
from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_reminders: int
    active_reminders: int
    completed_reminders: int
    failed_reminders: int
    total_tickets: int
    today_tickets: int
    whatsapp_connected: bool
    messages_sent_today: int


class ActivityLogItem(BaseModel):
    id: str
    action: str
    details: str | None
    created_at: datetime


class DashboardStatsResponse(BaseModel):
    stats: DashboardStats
    recent_activities: List[ActivityLogItem]


class ReminderChartData(BaseModel):
    labels: List[str]
    completed: List[int]
    pending: List[int]
    failed: List[int]

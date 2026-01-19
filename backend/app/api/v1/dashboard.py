from datetime import date, datetime
from fastapi import APIRouter
from sqlalchemy import select, func, and_
from app.api.deps import CurrentUser, DbSession
from app.models import (
    Reminder, ReminderStatus,
    Ticket, TicketStatus,
    WhatsAppAccount, WhatsAppStatus,
    BulkMessage, MessageStatus,
    ActivityLog
)
from app.schemas import DashboardStats, DashboardStatsResponse, ActivityLogItem, ReminderChartData


router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir les statistiques du tableau de bord"""
    today = date.today()
    
    # Reminder stats
    total_reminders = await db.scalar(
        select(func.count()).select_from(Reminder).where(Reminder.user_id == current_user.id)
    )
    
    active_reminders = await db.scalar(
        select(func.count()).select_from(Reminder).where(
            and_(Reminder.user_id == current_user.id, Reminder.status == ReminderStatus.PENDING)
        )
    )
    
    completed_reminders = await db.scalar(
        select(func.count()).select_from(Reminder).where(
            and_(Reminder.user_id == current_user.id, Reminder.status == ReminderStatus.COMPLETED)
        )
    )
    
    failed_reminders = await db.scalar(
        select(func.count()).select_from(Reminder).where(
            and_(Reminder.user_id == current_user.id, Reminder.status == ReminderStatus.FAILED)
        )
    )
    
    # Ticket stats
    total_tickets = await db.scalar(
        select(func.count()).select_from(Ticket).where(Ticket.user_id == current_user.id)
    )
    
    today_tickets = await db.scalar(
        select(func.count()).select_from(Ticket).where(
            and_(Ticket.user_id == current_user.id, Ticket.appointment_date == today)
        )
    )
    
    # WhatsApp status
    result = await db.execute(
        select(WhatsAppAccount).where(WhatsAppAccount.user_id == current_user.id)
    )
    whatsapp = result.scalar_one_or_none()
    whatsapp_connected = whatsapp and whatsapp.status == WhatsAppStatus.CONNECTED
    
    # Messages sent today
    messages_sent_today = await db.scalar(
        select(func.sum(BulkMessage.sent_count)).where(
            and_(
                BulkMessage.user_id == current_user.id,
                func.date(BulkMessage.created_at) == today
            )
        )
    ) or 0
    
    # Recent activities
    result = await db.execute(
        select(ActivityLog)
        .where(ActivityLog.user_id == current_user.id)
        .order_by(ActivityLog.created_at.desc())
        .limit(10)
    )
    activities = result.scalars().all()
    
    return DashboardStatsResponse(
        stats=DashboardStats(
            total_reminders=total_reminders or 0,
            active_reminders=active_reminders or 0,
            completed_reminders=completed_reminders or 0,
            failed_reminders=failed_reminders or 0,
            total_tickets=total_tickets or 0,
            today_tickets=today_tickets or 0,
            whatsapp_connected=whatsapp_connected,
            messages_sent_today=messages_sent_today
        ),
        recent_activities=[
            ActivityLogItem(
                id=str(a.id),
                action=a.action,
                details=a.details,
                created_at=a.created_at
            )
            for a in activities
        ]
    )


@router.get("/chart-data", response_model=ReminderChartData)
async def get_reminder_chart_data(
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir les données pour le graphique des rappels"""
    # Get last 7 days data
    labels = []
    completed = []
    pending = []
    failed = []
    
    today = date.today()
    
    for i in range(6, -1, -1):
        day = today.replace(day=today.day - i) if today.day > i else today
        labels.append(day.strftime("%d/%m"))
        
        # Count by status for each day
        c = await db.scalar(
            select(func.count()).select_from(Reminder).where(
                and_(
                    Reminder.user_id == current_user.id,
                    Reminder.status == ReminderStatus.COMPLETED,
                    func.date(Reminder.updated_at) == day
                )
            )
        ) or 0
        completed.append(c)
        
        p = await db.scalar(
            select(func.count()).select_from(Reminder).where(
                and_(
                    Reminder.user_id == current_user.id,
                    Reminder.status == ReminderStatus.PENDING,
                    func.date(Reminder.created_at) == day
                )
            )
        ) or 0
        pending.append(p)
        
        f = await db.scalar(
            select(func.count()).select_from(Reminder).where(
                and_(
                    Reminder.user_id == current_user.id,
                    Reminder.status == ReminderStatus.FAILED,
                    func.date(Reminder.updated_at) == day
                )
            )
        ) or 0
        failed.append(f)
    
    return ReminderChartData(
        labels=labels,
        completed=completed,
        pending=pending,
        failed=failed
    )

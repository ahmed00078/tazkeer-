import uuid
from datetime import date
from typing import Optional
from fastapi import APIRouter, HTTPException, status, Query
from sqlalchemy import select, func, and_
from app.api.deps import CurrentUser, DbSession
from app.models import Reminder, ReminderStatus
from app.schemas import (
    ReminderCreate, 
    ReminderUpdate, 
    ReminderResponse, 
    ReminderListResponse
)


router = APIRouter(prefix="/reminders", tags=["Reminders"])


@router.get("", response_model=ReminderListResponse)
async def list_reminders(
    current_user: CurrentUser,
    db: DbSession,
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status_filter: Optional[ReminderStatus] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None
):
    """Liste des rappels avec filtres"""
    query = select(Reminder).where(Reminder.user_id == current_user.id)
    
    if status_filter:
        query = query.where(Reminder.status == status_filter)
    if date_from:
        query = query.where(Reminder.appointment_date >= date_from)
    if date_to:
        query = query.where(Reminder.appointment_date <= date_to)
    
    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    # Get items
    query = query.order_by(Reminder.appointment_date.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    items = result.scalars().all()
    
    return ReminderListResponse(
        items=items,
        total=total,
        page=page,
        per_page=per_page
    )


@router.post("", response_model=ReminderResponse, status_code=status.HTTP_201_CREATED)
async def create_reminder(
    data: ReminderCreate,
    current_user: CurrentUser,
    db: DbSession
):
    """Créer un nouveau rappel"""
    reminder = Reminder(
        user_id=current_user.id,
        appointment_date=data.appointment_date,
        school_name=data.school_name,
        student_name=data.student_name,
        message=data.message,
        whatsapp_number=data.whatsapp_number,
        notify_before_days=data.notify_before_days,
        notes=data.notes
    )
    
    db.add(reminder)
    await db.commit()
    await db.refresh(reminder)
    
    # TODO: Schedule reminder if not send_immediately
    # TODO: Send immediately if requested
    
    return reminder


@router.get("/{reminder_id}", response_model=ReminderResponse)
async def get_reminder(
    reminder_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir un rappel par ID"""
    result = await db.execute(
        select(Reminder).where(
            and_(Reminder.id == reminder_id, Reminder.user_id == current_user.id)
        )
    )
    reminder = result.scalar_one_or_none()
    
    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rappel non trouvé"
        )
    
    return reminder


@router.put("/{reminder_id}", response_model=ReminderResponse)
async def update_reminder(
    reminder_id: uuid.UUID,
    data: ReminderUpdate,
    current_user: CurrentUser,
    db: DbSession
):
    """Mettre à jour un rappel"""
    result = await db.execute(
        select(Reminder).where(
            and_(Reminder.id == reminder_id, Reminder.user_id == current_user.id)
        )
    )
    reminder = result.scalar_one_or_none()
    
    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rappel non trouvé"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(reminder, field, value)
    
    await db.commit()
    await db.refresh(reminder)
    
    return reminder


@router.delete("/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_reminder(
    reminder_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Supprimer un rappel"""
    result = await db.execute(
        select(Reminder).where(
            and_(Reminder.id == reminder_id, Reminder.user_id == current_user.id)
        )
    )
    reminder = result.scalar_one_or_none()
    
    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rappel non trouvé"
        )
    
    await db.delete(reminder)
    await db.commit()


@router.post("/{reminder_id}/complete", response_model=ReminderResponse)
async def mark_reminder_complete(
    reminder_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Marquer un rappel comme complété"""
    result = await db.execute(
        select(Reminder).where(
            and_(Reminder.id == reminder_id, Reminder.user_id == current_user.id)
        )
    )
    reminder = result.scalar_one_or_none()
    
    if not reminder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rappel non trouvé"
        )
    
    reminder.status = ReminderStatus.COMPLETED
    await db.commit()
    await db.refresh(reminder)
    
    return reminder

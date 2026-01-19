import uuid
from typing import Optional
from fastapi import APIRouter, HTTPException, status, Query
from sqlalchemy import select, func, and_
from app.api.deps import CurrentUser, DbSession
from app.models import BulkMessage, MessageStatus, ActivityLog
from app.schemas import (
    BulkMessageCreate, 
    BulkMessageUpdate, 
    BulkMessageResponse, 
    BulkMessageListResponse
)


router = APIRouter(prefix="/messages", tags=["Bulk Messages"])


@router.get("", response_model=BulkMessageListResponse)
async def list_bulk_messages(
    current_user: CurrentUser,
    db: DbSession,
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status_filter: Optional[MessageStatus] = None
):
    """Liste des messages en masse"""
    query = select(BulkMessage).where(BulkMessage.user_id == current_user.id)
    
    if status_filter:
        query = query.where(BulkMessage.status == status_filter)
    
    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    # Get items
    query = query.order_by(BulkMessage.created_at.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    items = result.scalars().all()
    
    return BulkMessageListResponse(
        items=items,
        total=total,
        page=page,
        per_page=per_page
    )


@router.post("", response_model=BulkMessageResponse, status_code=status.HTTP_201_CREATED)
async def create_bulk_message(
    data: BulkMessageCreate,
    current_user: CurrentUser,
    db: DbSession
):
    """Créer un nouveau message en masse"""
    message = BulkMessage(
        user_id=current_user.id,
        title=data.title,
        message_template=data.message_template,
        recipients=[r.model_dump() for r in data.recipients],
        scheduled_at=data.scheduled_at,
        status=MessageStatus.SCHEDULED if data.scheduled_at else MessageStatus.DRAFT
    )
    
    db.add(message)
    await db.commit()
    await db.refresh(message)
    
    return message


@router.get("/{message_id}", response_model=BulkMessageResponse)
async def get_bulk_message(
    message_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir un message par ID"""
    result = await db.execute(
        select(BulkMessage).where(
            and_(BulkMessage.id == message_id, BulkMessage.user_id == current_user.id)
        )
    )
    message = result.scalar_one_or_none()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message non trouvé"
        )
    
    return message


@router.put("/{message_id}", response_model=BulkMessageResponse)
async def update_bulk_message(
    message_id: uuid.UUID,
    data: BulkMessageUpdate,
    current_user: CurrentUser,
    db: DbSession
):
    """Mettre à jour un message"""
    result = await db.execute(
        select(BulkMessage).where(
            and_(BulkMessage.id == message_id, BulkMessage.user_id == current_user.id)
        )
    )
    message = result.scalar_one_or_none()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message non trouvé"
        )
    
    if message.status not in [MessageStatus.DRAFT, MessageStatus.SCHEDULED]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Impossible de modifier un message en cours d'envoi ou envoyé"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    if "recipients" in update_data:
        update_data["recipients"] = [r.model_dump() if hasattr(r, 'model_dump') else r for r in update_data["recipients"]]
    
    for field, value in update_data.items():
        setattr(message, field, value)
    
    await db.commit()
    await db.refresh(message)
    
    return message


@router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_bulk_message(
    message_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Supprimer un message"""
    result = await db.execute(
        select(BulkMessage).where(
            and_(BulkMessage.id == message_id, BulkMessage.user_id == current_user.id)
        )
    )
    message = result.scalar_one_or_none()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message non trouvé"
        )
    
    await db.delete(message)
    await db.commit()


@router.post("/{message_id}/send")
async def send_bulk_message(
    message_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Envoyer un message en masse"""
    result = await db.execute(
        select(BulkMessage).where(
            and_(BulkMessage.id == message_id, BulkMessage.user_id == current_user.id)
        )
    )
    message = result.scalar_one_or_none()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message non trouvé"
        )
    
    if message.status not in [MessageStatus.DRAFT, MessageStatus.SCHEDULED]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce message ne peut pas être envoyé"
        )
    
    message.status = MessageStatus.SENDING
    
    # Log activity
    activity = ActivityLog(
        user_id=current_user.id,
        action="bulk_message_sending",
        details=f"Envoi de message en masse: {message.title}"
    )
    db.add(activity)
    await db.commit()
    
    # TODO: Trigger actual sending via WhatsApp service
    
    return {"message": "Envoi en cours", "message_id": str(message.id)}

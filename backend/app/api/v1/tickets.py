import uuid
from datetime import date
from typing import Optional
from fastapi import APIRouter, HTTPException, status, Query
from sqlalchemy import select, func, and_
from app.api.deps import CurrentUser, DbSession
from app.models import Ticket, TicketStatus
from app.schemas import (
    TicketCreate, 
    TicketUpdate, 
    TicketResponse, 
    TicketListResponse
)


router = APIRouter(prefix="/tickets", tags=["Tickets"])


@router.get("", response_model=TicketListResponse)
async def list_tickets(
    current_user: CurrentUser,
    db: DbSession,
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status_filter: Optional[TicketStatus] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None
):
    """Liste des tickets avec filtres"""
    query = select(Ticket).where(Ticket.user_id == current_user.id)
    
    if status_filter:
        query = query.where(Ticket.status == status_filter)
    if date_from:
        query = query.where(Ticket.appointment_date >= date_from)
    if date_to:
        query = query.where(Ticket.appointment_date <= date_to)
    
    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)
    
    # Get items
    query = query.order_by(Ticket.appointment_date.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
    items = result.scalars().all()
    
    return TicketListResponse(
        items=items,
        total=total,
        page=page,
        per_page=per_page
    )


@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
async def create_ticket(
    data: TicketCreate,
    current_user: CurrentUser,
    db: DbSession
):
    """Créer un nouveau ticket"""
    ticket = Ticket(
        user_id=current_user.id,
        title=data.title,
        client_name=data.client_name,
        appointment_date=data.appointment_date,
        notes=data.notes
    )
    
    db.add(ticket)
    await db.commit()
    await db.refresh(ticket)
    
    return ticket


@router.get("/{ticket_id}", response_model=TicketResponse)
async def get_ticket(
    ticket_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir un ticket par ID"""
    result = await db.execute(
        select(Ticket).where(
            and_(Ticket.id == ticket_id, Ticket.user_id == current_user.id)
        )
    )
    ticket = result.scalar_one_or_none()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket non trouvé"
        )
    
    return ticket


@router.put("/{ticket_id}", response_model=TicketResponse)
async def update_ticket(
    ticket_id: uuid.UUID,
    data: TicketUpdate,
    current_user: CurrentUser,
    db: DbSession
):
    """Mettre à jour un ticket"""
    result = await db.execute(
        select(Ticket).where(
            and_(Ticket.id == ticket_id, Ticket.user_id == current_user.id)
        )
    )
    ticket = result.scalar_one_or_none()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket non trouvé"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(ticket, field, value)
    
    await db.commit()
    await db.refresh(ticket)
    
    return ticket


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_ticket(
    ticket_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Supprimer un ticket"""
    result = await db.execute(
        select(Ticket).where(
            and_(Ticket.id == ticket_id, Ticket.user_id == current_user.id)
        )
    )
    ticket = result.scalar_one_or_none()
    
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket non trouvé"
        )
    
    await db.delete(ticket)
    await db.commit()

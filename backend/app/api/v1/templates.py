import uuid
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select, func, and_
from app.api.deps import CurrentUser, DbSession
from app.models import MessageTemplate
from app.schemas import (
    MessageTemplateCreate, 
    MessageTemplateUpdate, 
    MessageTemplateResponse, 
    MessageTemplateListResponse
)


router = APIRouter(prefix="/templates", tags=["Message Templates"])


@router.get("", response_model=MessageTemplateListResponse)
async def list_templates(
    current_user: CurrentUser,
    db: DbSession
):
    """Liste des modèles de messages"""
    query = select(MessageTemplate).where(MessageTemplate.user_id == current_user.id)
    query = query.order_by(MessageTemplate.created_at.desc())
    
    result = await db.execute(query)
    items = result.scalars().all()
    
    return MessageTemplateListResponse(
        items=items,
        total=len(items)
    )


@router.post("", response_model=MessageTemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_template(
    data: MessageTemplateCreate,
    current_user: CurrentUser,
    db: DbSession
):
    """Créer un nouveau modèle de message"""
    template = MessageTemplate(
        user_id=current_user.id,
        name=data.name,
        content=data.content,
        variables=data.variables
    )
    
    db.add(template)
    await db.commit()
    await db.refresh(template)
    
    return template


@router.get("/{template_id}", response_model=MessageTemplateResponse)
async def get_template(
    template_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir un modèle par ID"""
    result = await db.execute(
        select(MessageTemplate).where(
            and_(MessageTemplate.id == template_id, MessageTemplate.user_id == current_user.id)
        )
    )
    template = result.scalar_one_or_none()
    
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Modèle non trouvé"
        )
    
    return template


@router.put("/{template_id}", response_model=MessageTemplateResponse)
async def update_template(
    template_id: uuid.UUID,
    data: MessageTemplateUpdate,
    current_user: CurrentUser,
    db: DbSession
):
    """Mettre à jour un modèle"""
    result = await db.execute(
        select(MessageTemplate).where(
            and_(MessageTemplate.id == template_id, MessageTemplate.user_id == current_user.id)
        )
    )
    template = result.scalar_one_or_none()
    
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Modèle non trouvé"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(template, field, value)
    
    await db.commit()
    await db.refresh(template)
    
    return template


@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_template(
    template_id: uuid.UUID,
    current_user: CurrentUser,
    db: DbSession
):
    """Supprimer un modèle"""
    result = await db.execute(
        select(MessageTemplate).where(
            and_(MessageTemplate.id == template_id, MessageTemplate.user_id == current_user.id)
        )
    )
    template = result.scalar_one_or_none()
    
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Modèle non trouvé"
        )
    
    await db.delete(template)
    await db.commit()

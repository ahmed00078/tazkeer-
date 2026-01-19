from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from app.api.deps import CurrentUser, DbSession
from app.models import WhatsAppAccount, WhatsAppStatus, ActivityLog
from app.schemas import WhatsAppStatusResponse, WhatsAppQRCodeResponse
import httpx
from app.core.config import settings


router = APIRouter(prefix="/whatsapp", tags=["WhatsApp"])


@router.get("/status", response_model=WhatsAppStatusResponse)
async def get_whatsapp_status(
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir le statut de connexion WhatsApp"""
    result = await db.execute(
        select(WhatsAppAccount).where(WhatsAppAccount.user_id == current_user.id)
    )
    account = result.scalar_one_or_none()
    
    if not account:
        return WhatsAppStatusResponse(
            is_connected=False,
            phone_number=None,
            last_connected_at=None,
            status=WhatsAppStatus.DISCONNECTED
        )
    
    return WhatsAppStatusResponse(
        is_connected=account.status == WhatsAppStatus.CONNECTED,
        phone_number=account.phone_number,
        last_connected_at=account.last_connected_at,
        status=account.status
    )


@router.post("/connect", response_model=WhatsAppQRCodeResponse)
async def connect_whatsapp(
    current_user: CurrentUser,
    db: DbSession
):
    """Initier la connexion WhatsApp et obtenir le QR code"""
    # Check for existing account
    result = await db.execute(
        select(WhatsAppAccount).where(WhatsAppAccount.user_id == current_user.id)
    )
    account = result.scalar_one_or_none()
    
    if not account:
        account = WhatsAppAccount(
            user_id=current_user.id,
            status=WhatsAppStatus.CONNECTING
        )
        db.add(account)
        await db.commit()
        await db.refresh(account)
    else:
        account.status = WhatsAppStatus.CONNECTING
        await db.commit()
    
    # Log activity
    activity = ActivityLog(
        user_id=current_user.id,
        action="whatsapp_connect_initiated",
        details="Tentative de connexion WhatsApp"
    )
    db.add(activity)
    await db.commit()
    
    # TODO: Call WhatsApp service to get QR code
    # For now, return a placeholder
    return WhatsAppQRCodeResponse(
        qr_code="placeholder_qr_code_base64",
        expires_at=datetime.utcnow()
    )


@router.post("/disconnect")
async def disconnect_whatsapp(
    current_user: CurrentUser,
    db: DbSession
):
    """Déconnecter WhatsApp"""
    result = await db.execute(
        select(WhatsAppAccount).where(WhatsAppAccount.user_id == current_user.id)
    )
    account = result.scalar_one_or_none()
    
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Aucun compte WhatsApp trouvé"
        )
    
    account.status = WhatsAppStatus.DISCONNECTED
    account.session_data = None
    
    # Log activity
    activity = ActivityLog(
        user_id=current_user.id,
        action="whatsapp_disconnected",
        details="WhatsApp déconnecté"
    )
    db.add(activity)
    await db.commit()
    
    return {"message": "WhatsApp déconnecté avec succès"}

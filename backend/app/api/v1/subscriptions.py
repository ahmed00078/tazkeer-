from datetime import date
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from app.api.deps import CurrentUser, DbSession
from app.models import Subscription
from app.schemas import SubscriptionResponse


router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])


@router.get("/current", response_model=SubscriptionResponse)
async def get_current_subscription(
    current_user: CurrentUser,
    db: DbSession
):
    """Obtenir l'abonnement actuel"""
    result = await db.execute(
        select(Subscription).where(Subscription.user_id == current_user.id)
    )
    subscription = result.scalar_one_or_none()
    
    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Aucun abonnement trouvé"
        )
    
    # Calculate days remaining
    days_remaining = None
    if subscription.end_date:
        delta = subscription.end_date - date.today()
        days_remaining = max(0, delta.days)
    
    response = SubscriptionResponse(
        id=subscription.id,
        user_id=subscription.user_id,
        plan_type=subscription.plan_type,
        start_date=subscription.start_date,
        end_date=subscription.end_date,
        is_active=subscription.is_active,
        features=subscription.features or {},
        days_remaining=days_remaining,
        created_at=subscription.created_at
    )
    
    return response

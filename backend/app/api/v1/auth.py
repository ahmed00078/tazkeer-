from datetime import date, timedelta
from fastapi import APIRouter, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from typing import Annotated
from fastapi import Depends

from app.api.deps import DbSession
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models import User, Subscription
from app.schemas import Token, RegisterRequest, UserResponse


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterRequest,
    db: DbSession
):
    """Inscription d'un nouvel utilisateur"""
    # Check if email exists
    result = await db.execute(select(User).where(User.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cet email est déjà utilisé"
        )
    
    # Create user
    user = User(
        email=data.email,
        password_hash=get_password_hash(data.password),
        full_name=data.full_name,
        phone=data.phone
    )
    db.add(user)
    await db.flush()
    
    # Create default subscription
    subscription = Subscription(
        user_id=user.id,
        plan_type="free",
        start_date=date.today(),
        end_date=date.today() + timedelta(days=30),
        is_active=True,
        features={
            "unlimited_whatsapp": False,
            "priority_support": False,
            "analytics_dashboard": True,
            "api_access": False,
            "max_reminders": 100,
            "max_bulk_messages": 10
        }
    )
    db.add(subscription)
    
    await db.commit()
    await db.refresh(user)
    
    return user


@router.post("/login", response_model=Token)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: DbSession
):
    """Connexion utilisateur"""
    result = await db.execute(select(User).where(User.email == form_data.username))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Compte désactivé"
        )
    
    access_token = create_access_token(data={"sub": str(user.id)})
    
    return Token(access_token=access_token)

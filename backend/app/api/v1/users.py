from fastapi import APIRouter, HTTPException, status
from app.api.deps import CurrentUser, DbSession
from app.core.security import verify_password, get_password_hash
from app.schemas import UserResponse, UserUpdate, PasswordUpdate


router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: CurrentUser):
    """Obtenir les informations de l'utilisateur connecté"""
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    data: UserUpdate,
    current_user: CurrentUser,
    db: DbSession
):
    """Mettre à jour le profil utilisateur"""
    update_data = data.model_dump(exclude_unset=True)
    
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    await db.commit()
    await db.refresh(current_user)
    
    return current_user


@router.put("/password")
async def update_password(
    data: PasswordUpdate,
    current_user: CurrentUser,
    db: DbSession
):
    """Changer le mot de passe"""
    if not verify_password(data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mot de passe actuel incorrect"
        )
    
    current_user.password_hash = get_password_hash(data.new_password)
    await db.commit()
    
    return {"message": "Mot de passe mis à jour avec succès"}

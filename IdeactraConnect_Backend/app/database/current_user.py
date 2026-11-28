# =============================================================================
# database/current_user.py
# FastAPI dependency that extracts and validates the JWT from every
# protected request, then returns the corresponding User ORM object.
# =============================================================================

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database.deps import get_db
from app.utils.jwt import verify_token
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = verify_token(token)
    user_id: str = payload.get("sub")

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload is missing subject claim.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.id == int(user_id)).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account associated with this token no longer exists.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


# ✅ UPDATED: Now checks is_premium_active instead of just is_premium
def require_premium(current_user: User = Depends(get_current_user)):
    if not current_user.is_premium_active:
        raise HTTPException(
            status_code=403, 
            detail="IdeactraConnect Premium subscription required or demo period has expired."
        )
    return current_user


# ✅ UPDATED: Now checks is_premium_active instead of just is_premium
def require_tier(required_tier: str):
    def dependency(current_user: User = Depends(get_current_user)):
        if not current_user.is_premium_active:
            raise HTTPException(status_code=403, detail="Premium subscription required or demo period has expired.")
        if required_tier.lower() != "any" and (not current_user.subscription_tier or current_user.subscription_tier.lower() != required_tier.lower()):
            raise HTTPException(status_code=403, detail=f"This feature requires the {required_tier.capitalize()} tier.")
        return current_user 
    return dependency
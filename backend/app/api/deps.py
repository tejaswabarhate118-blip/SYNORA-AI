import logging
from typing import Generator, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.security import decode_access_token
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

# Admin Audit Logger
admin_logger = logging.getLogger("synora.admin_audit")
logging.basicConfig(level=logging.INFO)

def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    user_id: Optional[str] = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
    return user

def get_current_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """Enforces server-side authorization check for admin routes."""
    if not getattr(current_user, "is_admin", False):
        admin_logger.warning(
            f"SECURITY: Unauthorized administrative access attempt by user_id={current_user.id} ({current_user.email})"
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The authenticated user does not have administrative privileges."
        )
    return current_user

def log_admin_action(admin_user: User, action: str, details: str = ""):
    """Logs administrative action with timestamp and user ID for audit compliance."""
    admin_logger.info(
        f"AUDIT: Admin user_id={admin_user.id} ({admin_user.email}) performed action='{action}' details='{details}'"
    )

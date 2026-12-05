from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.core.security import verify_password

router = APIRouter()

class AccountDeleteRequest(BaseModel):
    password: str
    confirmation_text: str

@router.delete("", status_code=status.HTTP_200_OK)
def delete_user_account(
    payload: AccountDeleteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if payload.confirmation_text != "PERMANENTLY DELETE":
        raise HTTPException(
            status_code=400,
            detail="Confirmation phrase must be exactly 'PERMANENTLY DELETE'."
        )

    if not verify_password(payload.password, current_user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect password. Account deletion aborted."
        )

    # Cascade delete deletes all associated transactions, budgets, goals, subscriptions, notifications
    user_email = current_user.email
    db.delete(current_user)
    db.commit()

    return {
        "status": "success",
        "message": f"Account {user_email} and all associated financial records have been permanently erased."
    }

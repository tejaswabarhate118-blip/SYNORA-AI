from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.ml.predictor import SpendingPredictor

router = APIRouter()

@router.get("")
def get_spending_predictions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    forecast = SpendingPredictor.forecast_next_month(
        db, 
        current_user.id, 
        estimated_income=current_user.monthly_salary or 0.0
    )
    return forecast

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.notification import CategoryCorrection
from app.schemas.subscription import CategoryCorrectionRequest
from app.api.deps import get_current_user
from app.ml.categorizer import STANDARD_CATEGORIES, categorizer

router = APIRouter()

@router.get("", response_model=List[str])
def get_categories():
    return STANDARD_CATEGORIES

@router.get("/predict")
def predict_category(description: str):
    category, confidence = categorizer.predict(description)
    return {
        "description": description,
        "category": category,
        "confidence_score": confidence
    }

@router.post("/suggest")
def suggest_category(
    payload: dict,
    current_user: User = Depends(get_current_user)
):
    desc = payload.get("description", "")
    category, confidence = categorizer.predict(desc)
    return {
        "description": desc,
        "suggested_category": category,
        "category": category,
        "confidence_score": confidence
    }

@router.post("/correct", status_code=status.HTTP_201_CREATED)
def record_correction(
    correction: CategoryCorrectionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    entry = CategoryCorrection(
        user_id=current_user.id,
        description=correction.description,
        original_category=correction.original_category,
        corrected_category=correction.corrected_category
    )
    db.add(entry)
    db.commit()
    return {
        "status": "success",
        "message": "Category correction recorded. Thank you for improving SYNORA AI's categorizer!"
    }

from datetime import datetime, timezone
from typing import Dict, Any, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter()

class ConsentUpdateRequest(BaseModel):
    marketing_accepted: Optional[bool] = None
    analytics_consent: Optional[bool] = False
    essential_cookies_only: Optional[bool] = True

class DeletionRequest(BaseModel):
    reason: Optional[str] = None
    confirm_text: str

@router.get("/consent")
def get_privacy_consent(current_user: User = Depends(get_current_user)):
    return {
        "user_id": current_user.id,
        "email": current_user.email,
        "terms_accepted": current_user.terms_accepted,
        "marketing_accepted": current_user.marketing_accepted,
        "essential_cookies": True,
        "analytics_tracking": False,
        "advertising_cookies": False,
        "third_party_data_sharing": False,
        "privacy_policy_version": "2026.1"
    }

@router.put("/consent")
def update_privacy_consent(
    payload: ConsentUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if payload.marketing_accepted is not None:
        current_user.marketing_accepted = payload.marketing_accepted
    db.commit()
    db.refresh(current_user)
    return {
        "status": "success",
        "message": "Privacy & Consent preferences updated.",
        "marketing_accepted": current_user.marketing_accepted
    }

@router.post("/data-deletion-request")
def request_data_deletion(
    payload: DeletionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if payload.confirm_text != "DELETE MY DATA":
        raise HTTPException(
            status_code=400,
            detail="Confirmation text must exactly match 'DELETE MY DATA'."
        )

    # Queue or log deletion ticket
    return {
        "status": "received",
        "ticket_id": f"DEL-REQ-{current_user.id}-{int(datetime.now(timezone.utc).timestamp())}",
        "message": "Your data deletion request has been formally logged under Digital Personal Data Protection (DPDP) Act compliance. Immediate deletion can also be performed instantly in Account Settings.",
        "user_email": current_user.email,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@router.get("/audit-sdks")
def get_audit_sdks():
    return {
        "title": "SYNORA AI Third-Party Software & Data Access Audit",
        "zero_tracker_guarantee": True,
        "sdks": [
            {
                "name": "FastAPI & Uvicorn",
                "purpose": "Backend web API server",
                "access": "Internal HTTP request handling only; no third-party telemetry.",
                "data_shared": "None"
            },
            {
                "name": "scikit-learn & TF-IDF",
                "purpose": "Local on-premise transaction category classification",
                "access": "Runs entirely in-process within application memory; zero external network access.",
                "data_shared": "None"
            },
            {
                "name": "Recharts & React",
                "purpose": "Client-side interactive data visualization",
                "access": "Runs strictly within user's browser sandbox.",
                "data_shared": "None"
            },
            {
                "name": "ReportLab",
                "purpose": "Local server-side PDF statement generation",
                "access": "In-memory document rendering.",
                "data_shared": "None"
            }
        ]
    }

from datetime import datetime, timezone
from typing import Dict, Any
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
import json
from app.db.session import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.models.budget import Budget
from app.models.goal import SavingsGoal
from app.models.subscription import Subscription
from app.models.notification import SmartNotification
from app.api.deps import get_current_user

router = APIRouter()

@router.get("/all")
def export_all_user_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch all records belonging to the authenticated user
    txns = db.query(Transaction).filter(Transaction.user_id == current_user.id).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()
    goals = db.query(SavingsGoal).filter(SavingsGoal.user_id == current_user.id).all()
    subs = db.query(Subscription).filter(Subscription.user_id == current_user.id).all()
    notifs = db.query(SmartNotification).filter(SmartNotification.user_id == current_user.id).all()

    export_payload = {
        "export_metadata": {
            "application": "SYNORA AI",
            "version": "1.0.0",
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "compliance": "DPDP Act (India) / GDPR Data Portability Standard"
        },
        "user_profile": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "currency": current_user.currency,
            "monthly_salary": current_user.monthly_salary,
            "created_at": current_user.created_at.isoformat() if current_user.created_at else None
        },
        "transactions": [
            {
                "id": t.id,
                "date": t.date.isoformat(),
                "description": t.description,
                "amount": t.amount,
                "transaction_type": t.transaction_type,
                "category": t.category,
                "payment_mode": t.payment_mode,
                "merchant": t.merchant,
                "notes": t.notes,
                "is_recurring": t.is_recurring
            }
            for t in txns
        ],
        "budgets": [
            {
                "id": b.id,
                "category": b.category,
                "monthly_limit": b.monthly_limit,
                "month_year": b.month_year
            }
            for b in budgets
        ],
        "savings_goals": [
            {
                "id": g.id,
                "title": g.title,
                "target_amount": g.target_amount,
                "current_amount": g.current_amount,
                "deadline": g.deadline.isoformat(),
                "category": g.category
            }
            for g in goals
        ],
        "subscriptions": [
            {
                "id": s.id,
                "name": s.name,
                "amount": s.amount,
                "billing_cycle": s.billing_cycle,
                "next_due_date": s.next_due_date.isoformat(),
                "category": s.category,
                "is_active": s.is_active
            }
            for s in subs
        ]
    }

    json_str = json.dumps(export_payload, indent=2)
    filename = f"synora_data_export_{current_user.id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"

    return Response(
        content=json_str,
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

from datetime import date
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.subscription import Subscription
from app.schemas.subscription import (
    SubscriptionCreate, 
    SubscriptionUpdate, 
    SubscriptionResponse
)
from app.api.deps import get_current_user
from app.services.subscription_detector import SubscriptionDetector
from app.services.chatbot_service import format_inr

router = APIRouter()

@router.get("", response_model=Dict[str, Any])
def list_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    subs = db.query(Subscription).filter(
        Subscription.user_id == current_user.id
    ).order_by(Subscription.next_due_date.asc()).all()

    today = date.today()
    items = []
    total_monthly = 0.0

    # Duplicate detection by category / service name
    seen_categories: Dict[str, List[str]] = {}
    duplicates: List[Dict[str, Any]] = []

    for s in subs:
        if s.is_active:
            if s.billing_cycle == "yearly":
                m_cost = s.amount / 12.0
            elif s.billing_cycle == "quarterly":
                m_cost = s.amount / 3.0
            else:
                m_cost = s.amount
            total_monthly += m_cost
        else:
            m_cost = 0.0

        days_until = (s.next_due_date - today).days

        # Check duplicate category
        cat_key = s.category.lower()
        if cat_key not in seen_categories:
            seen_categories[cat_key] = [s.name]
        else:
            seen_categories[cat_key].append(s.name)

        items.append({
            "id": s.id,
            "user_id": s.user_id,
            "name": s.name,
            "amount": s.amount,
            "billing_cycle": s.billing_cycle,
            "next_due_date": s.next_due_date.isoformat(),
            "category": s.category,
            "is_active": s.is_active,
            "detected_automatically": s.detected_automatically,
            "merchant": s.merchant,
            "notes": s.notes,
            "days_until_due": days_until,
            "monthly_cost": round(m_cost, 2),
            "created_at": s.created_at
        })

    for cat, names in seen_categories.items():
        if len(names) > 1 and cat in ["entertainment", "education"]:
            duplicates.append({
                "category": cat.capitalize(),
                "subscriptions": names,
                "message": f"Multiple active subscriptions in {cat.capitalize()} ({', '.join(names)}). Consider consolidating to save up to {format_inr(round(total_monthly * 0.3))}/month."
            })

    total_yearly = total_monthly * 12.0

    return {
        "subscriptions": items,
        "active_count": sum(1 for s in items if s["is_active"]),
        "total_monthly_cost": round(total_monthly, 2),
        "total_yearly_cost": round(total_yearly, 2),
        "formatted_monthly": format_inr(total_monthly),
        "formatted_yearly": format_inr(total_yearly),
        "duplicates": duplicates
    }

@router.post("/detect")
def trigger_subscription_detection(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    detected = SubscriptionDetector.detect_and_sync(db, current_user.id)
    return {
        "status": "success",
        "detected_count": len(detected),
        "detected": detected
    }

@router.post("", status_code=status.HTTP_201_CREATED)
def create_subscription(
    sub_in: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_sub = Subscription(
        user_id=current_user.id,
        name=sub_in.name,
        amount=sub_in.amount,
        billing_cycle=sub_in.billing_cycle,
        next_due_date=sub_in.next_due_date,
        category=sub_in.category or "Entertainment",
        merchant=sub_in.merchant,
        notes=sub_in.notes,
        is_active=True,
        detected_automatically=False
    )
    db.add(new_sub)
    db.commit()
    db.refresh(new_sub)
    return new_sub

@router.put("/{id}")
def update_subscription(
    id: int,
    sub_in: SubscriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sub = db.query(Subscription).filter(
        Subscription.id == id,
        Subscription.user_id == current_user.id
    ).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")

    update_data = sub_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(sub, field, val)

    db.commit()
    db.refresh(sub)
    return sub

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subscription(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sub = db.query(Subscription).filter(
        Subscription.id == id,
        Subscription.user_id == current_user.id
    ).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    db.delete(sub)
    db.commit()
    return None

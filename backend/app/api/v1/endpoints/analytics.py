from datetime import date, timedelta
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.db.session import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.api.deps import get_current_user
from app.services.health_score import HealthScoreService
from app.services.chatbot_service import ChatbotService, format_inr
from app.schemas.subscription import AffordabilityQuery

router = APIRouter()

@router.get("/health-score")
def get_health_score(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return HealthScoreService.calculate(db, current_user.id)

@router.get("/spending-habits")
def get_spending_habits(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    # Fetch last 6 months transactions
    start_date = date.today() - timedelta(days=180)
    txns = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "expense",
        Transaction.date >= start_date
    ).all()

    # 1. By Weekday (Mon = 0, Sun = 6)
    weekday_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekday_totals = [0.0] * 7
    weekday_counts = [0] * 7

    # 2. By Category
    category_totals: Dict[str, float] = {}

    # 3. By Merchant
    merchant_totals: Dict[str, float] = {}

    # 4. By Month
    month_totals: Dict[str, float] = {}

    for t in txns:
        w = t.date.weekday()
        weekday_totals[w] += t.amount
        weekday_counts[w] += 1

        category_totals[t.category] = category_totals.get(t.category, 0.0) + t.amount

        # Merchant extraction
        m = t.merchant or t.description.split()[0]
        m = m.replace(",", "").strip().title()
        if len(m) > 2:
            merchant_totals[m] = merchant_totals.get(m, 0.0) + t.amount

        m_key = t.date.strftime("%b %Y")
        month_totals[m_key] = month_totals.get(m_key, 0.0) + t.amount

    weekday_data = [
        {"day": weekday_names[i], "total": round(weekday_totals[i], 2), "count": weekday_counts[i]}
        for i in range(7)
    ]

    top_merchants = [
        {"merchant": k, "amount": round(v, 2)}
        for k, v in sorted(merchant_totals.items(), key=lambda x: x[1], reverse=True)[:8]
    ]

    category_data = [
        {"category": k, "amount": round(v, 2)}
        for k, v in sorted(category_totals.items(), key=lambda x: x[1], reverse=True)
    ]

    # Weekend vs Weekday analysis
    weekday_sum = sum(weekday_totals[:5])
    weekend_sum = sum(weekday_totals[5:])
    weekend_share = round((weekend_sum / max(1.0, weekday_sum + weekend_sum)) * 100, 1)

    return {
        "weekday_distribution": weekday_data,
        "top_categories": category_data,
        "top_merchants": top_merchants,
        "weekend_spend_share": weekend_share,
        "total_analyzed_expenses": round(sum(weekday_totals), 2),
        "total_analyzed_transactions": len(txns)
    }

@router.get("/safe-to-spend")
def get_safe_to_spend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()
    first_this_month = date(today.year, today.month, 1)

    txns = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= first_this_month
    ).all()

    income = sum(t.amount for t in txns if t.transaction_type == "income") or current_user.monthly_salary or 0.0
    expense = sum(t.amount for t in txns if t.transaction_type == "expense")
    unspent = max(0.0, income - expense)

    days_in_month = 30
    remaining_days = max(1, days_in_month - today.day)
    daily_safe = round(unspent / remaining_days, 2)

    return {
        "daily_safe_to_spend": daily_safe,
        "remaining_days": remaining_days,
        "current_unspent_savings": round(unspent, 2),
        "current_month_income": round(income, 2),
        "current_month_expense": round(expense, 2),
        "formatted_daily_safe": format_inr(daily_safe)
    }

@router.get("/anomalies")
def get_anomalies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = 10
):
    # Anomalies: transactions flagged or amount > 2.5x category average
    anomalies = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "expense"
    ).order_by(Transaction.amount.desc()).limit(limit).all()

    results = []
    for a in anomalies:
        if a.amount >= 7500 or a.is_anomaly:
            results.append({
                "id": a.id,
                "description": a.description,
                "amount": a.amount,
                "formatted_amount": format_inr(a.amount),
                "category": a.category,
                "date": a.date.isoformat(),
                "reason": f"High single-ticket spend ({format_inr(a.amount)}) exceeding routine thresholds."
            })

    return results

@router.post("/affordability-simulator")
def simulate_affordability(
    query: AffordabilityQuery,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = ChatbotService.evaluate_affordability(
        db, 
        current_user.id, 
        query.item_name, 
        query.item_cost
    )
    return res

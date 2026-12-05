from datetime import date, timedelta
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.models.budget import Budget
from app.api.deps import get_current_user
from app.services.health_score import HealthScoreService
from app.services.chatbot_service import format_inr
from app.ml.predictor import SpendingPredictor

router = APIRouter()

@router.get("")
def get_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    today = date.today()
    first_this_month = date(today.year, today.month, 1)
    prev_month_end = first_this_month - timedelta(days=1)
    first_prev_month = date(prev_month_end.year, prev_month_end.month, 1)

    # Current month txns
    this_txns = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= first_this_month
    ).all()

    # Previous month txns
    prev_txns = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= first_prev_month,
        Transaction.date <= prev_month_end
    ).all()

    this_income = sum(t.amount for t in this_txns if t.transaction_type == "income") or current_user.monthly_salary or 0.0
    this_expense = sum(t.amount for t in this_txns if t.transaction_type == "expense")
    prev_expense = sum(t.amount for t in prev_txns if t.transaction_type == "expense")

    # Category breakdown this month
    this_cat_spend: Dict[str, float] = {}
    for t in this_txns:
        if t.transaction_type == "expense":
            this_cat_spend[t.category] = this_cat_spend.get(t.category, 0.0) + t.amount

    # Category breakdown prev month
    prev_cat_spend: Dict[str, float] = {}
    for t in prev_txns:
        if t.transaction_type == "expense":
            prev_cat_spend[t.category] = prev_cat_spend.get(t.category, 0.0) + t.amount

    recommendations: List[Dict[str, Any]] = []

    # 1. Dining/Food optimization
    food_spent = this_cat_spend.get("Food and Dining", 0.0)
    if food_spent > 2500:
        savings_pot = round(food_spent * 0.15)
        recommendations.append({
            "id": "rec_food",
            "type": "saving_opportunity",
            "title": "Smart Food & Dining Optimization",
            "message": f"You spent {format_inr(food_spent)} on food this month. Reducing it by 15% through home cooking or meal planning could save {format_inr(savings_pot)}.",
            "impact_amount": savings_pot,
            "category": "Food and Dining",
            "icon": "Utensils",
            "priority": "high" if food_spent > 10000 else "medium"
        })

    # 2. MoM category increase alert
    for cat, curr_amt in this_cat_spend.items():
        prev_amt = prev_cat_spend.get(cat, 0.0)
        if prev_amt > 1500 and curr_amt > prev_amt * 1.25:
            pct_rise = round(((curr_amt - prev_amt) / prev_amt) * 100)
            recommendations.append({
                "id": f"rec_rise_{cat}",
                "type": "surge_alert",
                "title": f"Higher {cat} Spending Alert",
                "message": f"Your {cat.lower()} spending is {pct_rise}% higher than last month ({format_inr(curr_amt)} vs {format_inr(prev_amt)}).",
                "impact_amount": round(curr_amt - prev_amt),
                "category": cat,
                "icon": "TrendingUp",
                "priority": "high"
            })

    # 3. Daily safe-to-spend tip
    days_in_month = 30
    remaining_days = max(1, days_in_month - today.day)
    savings_cushion = max(0.0, this_income - this_expense)
    daily_safe = round(savings_cushion / remaining_days)
    recommendations.append({
        "id": "rec_safe_spend",
        "type": "daily_guidance",
        "title": "Daily Spending Runway",
        "message": f"You can safely spend {format_inr(daily_safe)} per day for the remaining {remaining_days} days of this month while preserving your net savings cushion.",
        "impact_amount": daily_safe,
        "category": "General",
        "icon": "ShieldCheck",
        "priority": "low"
    })

    # 4. Budget threshold check
    active_budgets = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month_year == today.strftime("%Y-%m")
    ).all()
    for b in active_budgets:
        spent = this_cat_spend.get(b.category, 0.0) if b.category != "OVERALL" else this_expense
        util = (spent / b.monthly_limit * 100.0) if b.monthly_limit > 0 else 0.0
        if util >= 80.0 and util < 100.0:
            recommendations.append({
                "id": f"rec_bgt_{b.id}",
                "type": "budget_warning",
                "title": f"Approaching {b.category} Budget Limit",
                "message": f"You have reached {util:.1f}% of your {b.category} budget ({format_inr(spent)} / {format_inr(b.monthly_limit)}).",
                "impact_amount": round(b.monthly_limit - spent),
                "category": b.category,
                "icon": "AlertTriangle",
                "priority": "medium"
            })
        elif util >= 100.0:
            recommendations.append({
                "id": f"rec_bgt_over_{b.id}",
                "type": "budget_breach",
                "title": f"{b.category} Budget Exceeded",
                "message": f"You have exceeded your {b.category} budget by {format_inr(spent - b.monthly_limit)} ({util:.1f}% utilized).",
                "impact_amount": round(spent - b.monthly_limit),
                "category": b.category,
                "icon": "AlertOctagon",
                "priority": "high"
            })

    # 5. Financial health score
    health_data = HealthScoreService.calculate(db, current_user.id)

    # 6. Prediction
    pred = SpendingPredictor.forecast_next_month(db, current_user.id, this_income)

    return {
        "recommendations": recommendations,
        "health_score": health_data,
        "spending_forecast": pred,
        "top_spending_category": max(this_cat_spend.items(), key=lambda x: x[1])[0] if this_cat_spend else "None",
        "monthly_summary": {
            "income": this_income,
            "expenses": this_expense,
            "net_savings": this_income - this_expense,
            "savings_rate": round(((this_income - this_expense) / max(1.0, this_income)) * 100.0, 1)
        }
    }

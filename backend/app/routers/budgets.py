from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.budget import Budget
from app.models.transaction import Transaction
from app.schemas.budget import BudgetCreate, BudgetUpdate, BudgetResponse
from app.api.deps import get_current_user

router = APIRouter()

@router.get("", response_model=List[BudgetResponse])
def get_budgets(
    month_year: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not month_year:
        month_year = date.today().strftime("%Y-%m")

    budgets = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month_year == month_year
    ).all()

    # Calculate actual spending in current month for each category
    yr, mo = int(month_year.split("-")[0]), int(month_year.split("-")[1])
    first_day = date(yr, mo, 1)
    if mo == 12:
        next_month_first = date(yr + 1, 1, 1)
    else:
        next_month_first = date(yr, mo + 1, 1)

    txns = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "expense",
        Transaction.date >= first_day,
        Transaction.date < next_month_first
    ).all()

    cat_spent: dict = {}
    total_spent = 0.0
    for t in txns:
        cat_spent[t.category] = cat_spent.get(t.category, 0.0) + t.amount
        total_spent += t.amount

    responses = []
    for b in budgets:
        spent = total_spent if b.category == "OVERALL" else cat_spent.get(b.category, 0.0)
        remaining = max(0.0, b.monthly_limit - spent)
        utilization = (spent / b.monthly_limit * 100.0) if b.monthly_limit > 0 else 0.0

        if utilization >= 100.0:
            status_val = "exceeded_100"
        elif utilization >= 80.0:
            status_val = "warning_80"
        else:
            status_val = "safe"

        resp = BudgetResponse(
            id=b.id,
            user_id=b.user_id,
            category=b.category,
            monthly_limit=b.monthly_limit,
            month_year=b.month_year,
            spent=round(spent, 2),
            remaining=round(remaining, 2),
            utilization_percentage=round(utilization, 1),
            status=status_val,
            created_at=b.created_at
        )
        responses.append(resp)

    return responses

@router.post("", response_model=BudgetResponse, status_code=status.HTTP_201_CREATED)
def set_budget(
    budget_in: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category == budget_in.category,
        Budget.month_year == budget_in.month_year
    ).first()

    if existing:
        existing.monthly_limit = budget_in.monthly_limit
        db.commit()
        db.refresh(existing)
        target_budget = existing
    else:
        new_b = Budget(
            user_id=current_user.id,
            category=budget_in.category,
            monthly_limit=budget_in.monthly_limit,
            month_year=budget_in.month_year
        )
        db.add(new_b)
        db.commit()
        db.refresh(new_b)
        target_budget = new_b

    return BudgetResponse(
        id=target_budget.id,
        user_id=target_budget.user_id,
        category=target_budget.category,
        monthly_limit=target_budget.monthly_limit,
        month_year=target_budget.month_year,
        spent=0.0,
        remaining=target_budget.monthly_limit,
        utilization_percentage=0.0,
        status="safe",
        created_at=target_budget.created_at
    )

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    b = db.query(Budget).filter(Budget.id == id, Budget.user_id == current_user.id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Budget not found")
    db.delete(b)
    db.commit()
    return None

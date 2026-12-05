from datetime import date, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.goal import SavingsGoal
from app.schemas.budget import GoalCreate, GoalUpdate, GoalContribution, GoalResponse
from app.api.deps import get_current_user

router = APIRouter()

def compute_goal_metrics(goal: SavingsGoal) -> GoalResponse:
    today = date.today()
    days_left = max(0, (goal.deadline - today).days)
    months_left = max(1.0, days_left / 30.4)
    remaining_amount = max(0.0, goal.target_amount - goal.current_amount)
    
    suggested_monthly = round(remaining_amount / months_left, 2) if remaining_amount > 0 else 0.0
    progress = round(min(100.0, (goal.current_amount / max(1.0, goal.target_amount)) * 100.0), 1)

    return GoalResponse(
        id=goal.id,
        user_id=goal.user_id,
        title=goal.title,
        target_amount=goal.target_amount,
        current_amount=goal.current_amount,
        deadline=goal.deadline,
        category=goal.category,
        notes=goal.notes,
        progress_percentage=progress,
        suggested_monthly_contribution=suggested_monthly,
        days_left=days_left,
        estimated_completion_date=goal.deadline.isoformat(),
        created_at=goal.created_at
    )

@router.get("", response_model=List[GoalResponse])
def get_goals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    goals = db.query(SavingsGoal).filter(SavingsGoal.user_id == current_user.id).order_by(SavingsGoal.deadline.asc()).all()
    return [compute_goal_metrics(g) for g in goals]

@router.post("", response_model=GoalResponse, status_code=status.HTTP_201_CREATED)
def create_goal(
    goal_in: GoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_goal = SavingsGoal(
        user_id=current_user.id,
        title=goal_in.title,
        target_amount=goal_in.target_amount,
        current_amount=goal_in.current_amount or 0.0,
        deadline=goal_in.deadline,
        category=goal_in.category or "General",
        notes=goal_in.notes
    )
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)
    return compute_goal_metrics(new_goal)

@router.put("/{id}", response_model=GoalResponse)
def update_goal(
    id: int,
    goal_in: GoalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Savings Goal not found")

    update_data = goal_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(goal, field, val)

    db.commit()
    db.refresh(goal)
    return compute_goal_metrics(goal)

@router.post("/{id}/contribute", response_model=GoalResponse)
def contribute_to_goal(
    id: int,
    contrib: GoalContribution,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Savings Goal not found")

    goal.current_amount += contrib.amount
    db.commit()
    db.refresh(goal)
    return compute_goal_metrics(goal)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Savings Goal not found")
    db.delete(goal)
    db.commit()
    return None

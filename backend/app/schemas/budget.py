from typing import Optional, List
from datetime import datetime, date
from pydantic import BaseModel, Field, ConfigDict

# Budget Schemas
class BudgetBase(BaseModel):
    category: str
    monthly_limit: float = Field(..., gt=0)
    month_year: str = Field(..., description="Format: YYYY-MM")

class BudgetCreate(BudgetBase):
    pass

class BudgetUpdate(BaseModel):
    monthly_limit: float = Field(..., gt=0)

class BudgetResponse(BudgetBase):
    id: int
    user_id: int
    spent: float = 0.0
    remaining: float = 0.0
    utilization_percentage: float = 0.0
    status: str = "normal" # "safe", "warning_80", "exceeded_100"
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Goal Schemas
class GoalBase(BaseModel):
    title: str
    target_amount: float = Field(..., gt=0)
    current_amount: float = Field(0.0, ge=0)
    deadline: date
    category: Optional[str] = "General"
    notes: Optional[str] = None

class GoalCreate(GoalBase):
    pass

class GoalUpdate(BaseModel):
    title: Optional[str] = None
    target_amount: Optional[float] = None
    current_amount: Optional[float] = None
    deadline: Optional[date] = None
    category: Optional[str] = None
    notes: Optional[str] = None

class GoalContribution(BaseModel):
    amount: float = Field(..., gt=0)

class GoalResponse(GoalBase):
    id: int
    user_id: int
    progress_percentage: float = 0.0
    suggested_monthly_contribution: float = 0.0
    estimated_completion_date: Optional[str] = None
    days_left: int = 0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

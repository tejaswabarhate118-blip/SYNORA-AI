from typing import Optional, List, Dict, Any
from datetime import date, datetime
from pydantic import BaseModel, Field, ConfigDict

class SubscriptionBase(BaseModel):
    name: str
    amount: float = Field(..., gt=0)
    billing_cycle: str = Field("monthly", pattern="^(monthly|quarterly|yearly)$")
    next_due_date: date
    category: Optional[str] = "Entertainment"
    merchant: Optional[str] = None
    notes: Optional[str] = None

class SubscriptionCreate(SubscriptionBase):
    pass

class SubscriptionUpdate(BaseModel):
    name: Optional[str] = None
    amount: Optional[float] = None
    billing_cycle: Optional[str] = None
    next_due_date: Optional[date] = None
    category: Optional[str] = None
    is_active: Optional[bool] = None
    notes: Optional[str] = None

class SubscriptionResponse(SubscriptionBase):
    id: int
    user_id: int
    is_active: bool
    detected_automatically: bool
    days_until_due: int = 0
    monthly_cost: float = 0.0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Chatbot schemas
class ChatQuery(BaseModel):
    message: str

class ChatResponse(BaseModel):
    query: str
    response: str
    intent: Optional[str] = None

class AffordabilityQuery(BaseModel):
    item_name: str
    item_cost: float = Field(..., gt=0)

# Upload schemas
class PreviewItem(BaseModel):
    temp_id: str
    date: str
    description: str
    cleaned_description: str
    amount: float
    transaction_type: str
    category: str
    confidence_score: float
    is_duplicate: bool
    selected: bool

class ImportConfirmItem(BaseModel):
    date: str
    description: str
    amount: float
    transaction_type: str
    category: str
    notes: Optional[str] = None
    payment_mode: Optional[str] = "Bank Import"

class ImportConfirmRequest(BaseModel):
    transactions: List[ImportConfirmItem]

# Category correction
class CategoryCorrectionRequest(BaseModel):
    description: str
    original_category: str
    corrected_category: str

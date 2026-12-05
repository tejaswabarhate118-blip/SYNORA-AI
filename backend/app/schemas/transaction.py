from typing import Optional, List
from datetime import date, datetime
from pydantic import BaseModel, Field, ConfigDict

class TransactionBase(BaseModel):
    amount: float = Field(..., gt=0)
    transaction_type: str = Field(..., pattern="^(income|expense)$")
    category: str
    description: str
    date: date
    notes: Optional[str] = None
    merchant: Optional[str] = None
    payment_mode: Optional[str] = "UPI"
    is_recurring: Optional[bool] = False

class TransactionCreate(TransactionBase):
    confidence_score: Optional[float] = None

class TransactionUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0)
    transaction_type: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    date: Optional[date] = None
    notes: Optional[str] = None
    merchant: Optional[str] = None
    payment_mode: Optional[str] = None
    is_recurring: Optional[bool] = None

class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    confidence_score: Optional[float] = None
    is_anomaly: bool = False
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class TransactionListResponse(BaseModel):
    items: List[TransactionResponse]
    total_count: int
    page: int
    page_size: int
    total_pages: int

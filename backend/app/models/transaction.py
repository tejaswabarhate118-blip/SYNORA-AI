from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.session import Base

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    transaction_type = Column(String(20), nullable=False) # 'income' or 'expense'
    category = Column(String(50), nullable=False, index=True)
    description = Column(String(255), nullable=False)
    date = Column(Date, nullable=False, index=True)
    notes = Column(String(500), nullable=True)
    merchant = Column(String(100), nullable=True)
    payment_mode = Column(String(50), default="UPI") # UPI, Credit Card, Debit Card, Net Banking, Cash
    is_recurring = Column(Boolean, default=False)
    confidence_score = Column(Float, nullable=True)
    is_anomaly = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="transactions")

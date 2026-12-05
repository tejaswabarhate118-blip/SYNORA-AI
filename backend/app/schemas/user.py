from typing import Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    currency: str = "INR"

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    terms_accepted: bool = Field(..., description="Consent to Terms of Service and Privacy Policy")
    marketing_accepted: Optional[bool] = False

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    monthly_salary: Optional[float] = None
    currency: Optional[str] = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6)

class UserResponse(UserBase):
    id: int
    is_active: bool
    terms_accepted: bool
    marketing_accepted: bool
    monthly_salary: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List

class LoginRequest(BaseModel):
    email: str
    password: str

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = Field(default="user", description="user | admin | company")


class User(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str = Field(default="user", description="user | admin | company")

    # Account status
    is_active: bool = True
    is_verified: bool = False

    # User stats
    total_orders: int = 0
    total_amount_paid: float = 0.0
    order_ids: List[str] = []           # Stores all order IDs
    last_order_date: Optional[datetime] = None

    # Timestamps
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

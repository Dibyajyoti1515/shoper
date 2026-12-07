from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class OrderCreate(BaseModel):
    user_id: str
    product_ids: List[str]
    total_amount: float
    delivery_user_id: Optional[str] = None


class Order(BaseModel):
    id: str
    user_id: str
    product_ids: List[str]
    total_amount: float
    order_time: datetime

    delivery_user_id: Optional[str] = None

    delivery_status: str = Field(
        default="pending",
        description="pending | shipped | out_for_delivery | delivered | failed"
    )
    is_delivered: bool = False
    delivered_at: Optional[datetime] = None
    delivery_time: Optional[datetime] = None

    class Config:
        from_attributes = True

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    chart_id: str
    role: str = Field(..., description="user | agent")
    message: str
    category: Optional[str] = Field(
        default=None,
        description=(
            "refund | damaged_product | delay | pricing | replacement | "
            "warranty | wrong_item | missing_item | cancellation | "
            "technical_issue | payment_issue | general_query | other"
        )
    )
    case_id: Optional[str] = None
    order_id: Optional[str] = None


class Message(BaseModel):
    id: str
    chart_id: str
    role: str
    message: str
    category: Optional[str]
    case_id: Optional[str]
    order_id: Optional[str]
    timestamp: datetime

    class Config:
        from_attributes = True

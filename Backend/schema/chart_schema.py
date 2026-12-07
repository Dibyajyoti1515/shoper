from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from schema.message_schema import Message
from datetime import datetime


# Data user/agent sends
class ChartDataCreate(BaseModel):
    user_id: str
    query: str
    chart_summary: Optional[str] = Field(
        default=None,
        description="Long-term memory or summary for the AI agent (up to 2000+ words)"
    )


# Stored chart document
class ChartData(BaseModel):
    id: str
    user_id: str
    chart_name: str
    history: Optional[List[Message]]
    chart_summary: Optional[str]
    last_updated: datetime

    class Config:
        from_attributes = True

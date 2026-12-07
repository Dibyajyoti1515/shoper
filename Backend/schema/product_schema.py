from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ProductCreate(BaseModel):
    name: str
    price: float
    stock: int
    description: str = Field(..., max_length=500)
    discount: float
    mfg: datetime
    exp: datetime


class Product(BaseModel):
    id: str
    name: str
    price: float
    stock: int
    description: str = Field(..., max_length=500)
    discount: float
    mfg: datetime
    exp: datetime

    class Config:
        from_attributes = True

from typing import Optional

from pydantic import BaseModel


class LotCreate(BaseModel):
    title: str
    description: str
    start_price: float
    creator_id: int
    photo: Optional[str] = None


class BidCreate(BaseModel):
    amount: float
    user_id: int

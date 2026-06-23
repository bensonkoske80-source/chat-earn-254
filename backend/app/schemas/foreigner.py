from pydantic import BaseModel
from typing import Optional


class ForeignerResponse(BaseModel):
    id: str
    name: str
    photo_url: Optional[str] = None
    country: str
    is_active: bool

    class Config:
        from_attributes = True


class ForeignerDetailResponse(ForeignerResponse):
    question: str
    attempts_allowed: int
    payout_amount_usd: float
    chat_cost_kes: float


class ForeignerCreateRequest(BaseModel):
    name: str
    country: str
    question: str
    correct_answer: str
    attempts_allowed: int = 3
    payout_amount_usd: float = 13.0
    chat_cost_kes: float = 10.0


class ForeignerUpdateRequest(BaseModel):
    name: Optional[str] = None
    country: Optional[str] = None
    question: Optional[str] = None
    correct_answer: Optional[str] = None
    attempts_allowed: Optional[int] = None
    payout_amount_usd: Optional[float] = None
    chat_cost_kes: Optional[float] = None
    is_active: Optional[bool] = None

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ChatResponse(BaseModel):
    id: str
    foreigner_id: str
    foreigner_name: str
    foreigner_photo: Optional[str] = None
    foreigner_country: str
    status: str
    attempts_left: int
    question: Optional[str] = None
    points_earned: float
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ChatStartResponse(BaseModel):
    chat_id: str
    message: str
    payment_request: Optional[dict] = None


class AnswerRequest(BaseModel):
    answer: str


class AnswerResponse(BaseModel):
    correct: bool
    attempts_left: int
    earned: float
    chat_status: str
    message: str

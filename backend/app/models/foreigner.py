import uuid
from datetime import datetime

from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Enum, Boolean, Text
from sqlalchemy import Uuid
from sqlalchemy.orm import relationship

from app.database import Base


class Foreigner(Base):
    __tablename__ = "foreigners"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    photo_url = Column(String(500), nullable=True)
    country = Column(String(100), nullable=False)
    question = Column(Text, nullable=False)
    correct_answer = Column(String(255), nullable=False)
    attempts_allowed = Column(Integer, default=3)
    payout_amount_usd = Column(Float, default=13.0)
    chat_cost_kes = Column(Float, default=10.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    chats = relationship("Chat", back_populates="foreigner")

import uuid
from datetime import datetime

from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy import Uuid
from sqlalchemy.orm import relationship

from app.database import Base


class Chat(Base):
    __tablename__ = "chats"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    foreigner_id = Column(Uuid, ForeignKey("foreigners.id"), nullable=False)
    status = Column(
        Enum("pending", "paid", "active", "completed", "failed", name="chat_status"),
        default="pending",
        nullable=False,
    )
    attempts_left = Column(Integer, default=3)
    payment_ref = Column(String(255), nullable=True)
    intasend_invoice_id = Column(String(255), nullable=True)
    points_earned = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="chats")
    foreigner = relationship("Foreigner", back_populates="chats")

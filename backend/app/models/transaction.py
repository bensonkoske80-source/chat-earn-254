import uuid
from datetime import datetime

from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Enum, Text
from sqlalchemy import Uuid
from sqlalchemy.orm import relationship

from app.database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)
    type = Column(Enum("payment", "earnings", "withdrawal", name="transaction_type"), nullable=False)
    amount_usd = Column(Float, default=0.0)
    amount_kes = Column(Float, default=0.0)
    exchange_rate = Column(Float, nullable=True)
    status = Column(
        Enum("pending", "completed", "failed", name="transaction_status"),
        default="pending",
    )
    intasend_ref = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="transactions")

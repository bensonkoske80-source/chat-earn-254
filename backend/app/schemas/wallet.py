from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class WalletResponse(BaseModel):
    balance_usd: float
    balance_kes: float
    exchange_rate: float
    min_withdrawal_usd: float


class TransactionResponse(BaseModel):
    id: str
    type: str
    amount_usd: float
    amount_kes: float
    status: str
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class WithdrawRequest(BaseModel):
    pass


class WithdrawResponse(BaseModel):
    success: bool
    message: str
    transaction_id: Optional[str] = None


class WithdrawalAdminResponse(BaseModel):
    id: str
    user_id: str
    username: str
    phone: str
    amount_usd: float
    amount_kes: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

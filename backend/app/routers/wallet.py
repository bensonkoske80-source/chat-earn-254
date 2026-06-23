from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.wallet import WalletResponse, TransactionResponse, WithdrawResponse, WithdrawRequest
from app.services.wallet_service import get_wallet, request_withdrawal
from app.utils.security import get_current_user
from app.config import settings

router = APIRouter(prefix="/api/wallet", tags=["Wallet"])


@router.get("", response_model=WalletResponse)
async def get_balance(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    wallet, rate = await get_wallet(db, str(user.id))
    return {
        "balance_usd": round(wallet.balance_usd, 2),
        "balance_kes": round(wallet.balance_usd * rate, 2),
        "exchange_rate": rate,
        "min_withdrawal_usd": settings.MIN_WITHDRAWAL_USD,
    }


@router.get("/transactions", response_model=list[TransactionResponse])
async def get_transactions(
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Transaction)
        .where(Transaction.user_id == user.id)
        .order_by(Transaction.created_at.desc())
        .limit(limit)
    )
    txns = result.scalars().all()
    return [
        TransactionResponse(
            id=str(t.id),
            type=t.type,
            amount_usd=t.amount_usd,
            amount_kes=t.amount_kes,
            status=t.status,
            description=t.description,
            created_at=t.created_at,
        )
        for t in txns
    ]


@router.post("/withdraw", response_model=WithdrawResponse)
async def withdraw(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await request_withdrawal(db, str(user.id))
    return {"success": True, "message": "Withdrawal request submitted for admin approval", "transaction_id": result["transaction_id"]}

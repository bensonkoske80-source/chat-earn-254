from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.config import settings
from app.models.wallet import Wallet
from app.models.transaction import Transaction
from app.utils.exchange_rate import get_usd_to_kes_rate
from fastapi import HTTPException, status


async def get_wallet(db: AsyncSession, user_id: str) -> tuple:
    result = await db.execute(select(Wallet).where(Wallet.user_id == user_id))
    wallet = result.scalar_one_or_none()
    if not wallet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wallet not found")

    rate = await get_usd_to_kes_rate()
    return wallet, rate


async def add_earnings(db: AsyncSession, user_id: str, amount_usd: float, description: str):
    result = await db.execute(select(Wallet).where(Wallet.user_id == user_id))
    wallet = result.scalar_one_or_none()
    if not wallet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wallet not found")

    rate = await get_usd_to_kes_rate()
    wallet.balance_usd += amount_usd

    txn = Transaction(
        user_id=user_id,
        type="earnings",
        amount_usd=amount_usd,
        amount_kes=round(amount_usd * rate, 2),
        exchange_rate=rate,
        status="completed",
        description=description,
    )
    db.add(txn)
    await db.commit()


async def request_withdrawal(db: AsyncSession, user_id: str) -> dict:
    result = await db.execute(select(Wallet).where(Wallet.user_id == user_id))
    wallet = result.scalar_one_or_none()
    if not wallet:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wallet not found")

    if wallet.balance_usd < settings.MIN_WITHDRAWAL_USD:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Minimum withdrawal is ${settings.MIN_WITHDRAWAL_USD}. Your balance: ${wallet.balance_usd:.2f}",
        )

    rate = await get_usd_to_kes_rate()
    amount_kes = round(wallet.balance_usd * rate, 2)

    txn = Transaction(
        user_id=user_id,
        type="withdrawal",
        amount_usd=wallet.balance_usd,
        amount_kes=amount_kes,
        exchange_rate=rate,
        status="pending",
        description=f"Withdrawal request - ${wallet.balance_usd:.2f}",
    )
    db.add(txn)
    await db.commit()
    await db.refresh(txn)

    return {"transaction_id": str(txn.id), "amount_usd": wallet.balance_usd, "amount_kes": amount_kes, "status": "pending"}

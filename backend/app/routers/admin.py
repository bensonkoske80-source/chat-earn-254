import os
import uuid
import httpx
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.user import User
from app.models.foreigner import Foreigner
from app.models.wallet import Wallet
from app.models.transaction import Transaction
from app.schemas.foreigner import ForeignerCreateRequest, ForeignerUpdateRequest, ForeignerResponse
from app.schemas.wallet import WithdrawalAdminResponse
from app.services.payment_service import send_b2c_payout
from app.utils.security import get_current_user
from app.config import settings

router = APIRouter(prefix="/api/admin", tags=["Admin"])


async def generate_face_photo():
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get("https://thispersondoesnotexist.com/")
            if resp.status_code == 200:
                filename = f"foreigner_{uuid.uuid4().hex}.jpg"
                os.makedirs("uploads/foreigners", exist_ok=True)
                path = f"uploads/foreigners/{filename}"
                with open(path, "wb") as f:
                    f.write(resp.content)
                return f"/{path}"
    except Exception:
        pass
    return None


@router.post("/foreigners", response_model=ForeignerResponse)
async def create_foreigner(
    req: ForeignerCreateRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    photo_url = await generate_face_photo()
    foreigner = Foreigner(
        name=req.name,
        country=req.country,
        question=req.question,
        correct_answer=req.correct_answer,
        attempts_allowed=req.attempts_allowed,
        payout_amount_usd=req.payout_amount_usd,
        chat_cost_kes=req.chat_cost_kes,
        photo_url=photo_url,
    )
    db.add(foreigner)
    await db.commit()
    await db.refresh(foreigner)

    return ForeignerResponse(
        id=str(foreigner.id),
        name=foreigner.name,
        photo_url=foreigner.photo_url,
        country=foreigner.country,
        is_active=foreigner.is_active,
    )


@router.put("/foreigners/{foreigner_id}", response_model=ForeignerResponse)
async def update_foreigner(
    foreigner_id: str,
    req: ForeignerUpdateRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Foreigner).where(Foreigner.id == foreigner_id))
    foreigner = result.scalar_one_or_none()
    if not foreigner:
        raise HTTPException(status_code=404, detail="Foreigner not found")

    update_data = req.model_dump(exclude_none=True)
    for key, value in update_data.items():
        setattr(foreigner, key, value)

    await db.commit()
    await db.refresh(foreigner)
    return ForeignerResponse(
        id=str(foreigner.id),
        name=foreigner.name,
        photo_url=foreigner.photo_url,
        country=foreigner.country,
        is_active=foreigner.is_active,
    )


@router.delete("/foreigners/{foreigner_id}")
async def delete_foreigner(
    foreigner_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Foreigner).where(Foreigner.id == foreigner_id))
    foreigner = result.scalar_one_or_none()
    if not foreigner:
        raise HTTPException(status_code=404, detail="Foreigner not found")
    foreigner.is_active = False
    await db.commit()
    return {"ok": True}


@router.get("/withdrawals", response_model=list[WithdrawalAdminResponse])
async def get_pending_withdrawals(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Transaction, User)
        .join(User, Transaction.user_id == User.id)
        .where(Transaction.type == "withdrawal", Transaction.status == "pending")
        .order_by(Transaction.created_at.asc())
    )
    rows = result.all()
    return [
        WithdrawalAdminResponse(
            id=str(t.id),
            user_id=str(u.id),
            username=u.username,
            phone=u.phone,
            amount_usd=t.amount_usd,
            amount_kes=t.amount_kes,
            status=t.status,
            created_at=t.created_at,
        )
        for t, u in rows
    ]


@router.post("/withdrawals/{txn_id}/approve")
async def approve_withdrawal(
    txn_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Transaction, User)
        .join(User, Transaction.user_id == User.id)
        .where(Transaction.id == txn_id, Transaction.type == "withdrawal")
    )
    row = result.one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Transaction not found")

    txn, user_rec = row

    payout_resp = await send_b2c_payout(
        name=user_rec.username,
        phone=user_rec.phone,
        amount_kes=txn.amount_kes,
        narrative=f"ChatAfrica payout - ${txn.amount_usd:.2f}",
    )

    txn.status = "completed"
    txn.intasend_ref = str(payout_resp.get("id", ""))

    wallet_result = await db.execute(select(Wallet).where(Wallet.user_id == user_rec.id))
    wallet = wallet_result.scalar_one()
    wallet.balance_usd = max(0, wallet.balance_usd - txn.amount_usd)
    await db.commit()

    return {"ok": True, "payout_response": payout_resp}


@router.get("/stats")
async def get_admin_stats(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    total_users = len((await db.execute(select(User))).scalars().all())
    total_earnings = (await db.execute(
        select(Transaction).where(Transaction.type == "earnings", Transaction.status == "completed")
    )).scalars().all()
    total_payouts = (await db.execute(
        select(Transaction).where(Transaction.type == "withdrawal", Transaction.status == "completed")
    )).scalars().all()

    return {
        "total_users": total_users,
        "total_earnings_usd": sum(t.amount_usd for t in total_earnings),
        "total_payouts_usd": sum(t.amount_usd for t in total_payouts),
        "pending_withdrawals": len(
            (await db.execute(
                select(Transaction).where(Transaction.type == "withdrawal", Transaction.status == "pending")
            )).scalars().all()
        ),
    }

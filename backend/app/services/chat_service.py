from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from fastapi import HTTPException, status

from app.models.chat import Chat
from app.models.foreigner import Foreigner
from app.models.user import User
from app.config import settings
from app.services.payment_service import send_stk_push
from app.services.wallet_service import add_earnings
from app.utils.exchange_rate import get_usd_to_kes_rate


async def start_chat(db: AsyncSession, user: User, foreigner_id: str) -> dict:
    f_result = await db.execute(select(Foreigner).where(Foreigner.id == foreigner_id, Foreigner.is_active == True))
    foreigner = f_result.scalar_one_or_none()
    if not foreigner:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Foreigner not found")

    chat = Chat(
        user_id=user.id,
        foreigner_id=foreigner.id,
        status="pending",
        attempts_left=foreigner.attempts_allowed,
    )
    db.add(chat)
    await db.flush()

    api_ref = f"chat_{chat.id}"
    try:
        payment_resp = await send_stk_push(user.phone, foreigner.chat_cost_kes, api_ref)
        chat.payment_ref = api_ref
        if payment_resp.get("invoice"):
            chat.intasend_invoice_id = payment_resp["invoice"].get("invoice_id")
        await db.commit()
        await db.refresh(chat)
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Payment failed: {str(e)}")

    return {
        "chat_id": str(chat.id),
        "message": "STK Push sent to your phone. Enter M-Pesa PIN to confirm.",
        "payment_request": payment_resp,
    }


async def confirm_chat_payment(db: AsyncSession, invoice_id: str):
    result = await db.execute(select(Chat).where(Chat.intasend_invoice_id == invoice_id))
    chat = result.scalar_one_or_none()
    if not chat:
        return

    chat.status = "paid"
    await db.commit()


async def answer_question(db: AsyncSession, user: User, chat_id: str, answer: str) -> dict:
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.user_id == user.id)
    )
    chat = result.scalar_one_or_none()
    if not chat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat not found")

    if chat.status not in ("paid", "active"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Chat is not active")

    if chat.status == "paid":
        chat.status = "active"

    f_result = await db.execute(select(Foreigner).where(Foreigner.id == chat.foreigner_id))
    foreigner = f_result.scalar_one()

    is_correct = answer.strip().lower() == foreigner.correct_answer.strip().lower()

    if is_correct:
        chat.points_earned = foreigner.payout_amount_usd
        chat.status = "completed"
        chat.attempts_left = 0
        await db.commit()

        await add_earnings(
            db, str(user.id), foreigner.payout_amount_usd,
            f"Correct answer with {foreigner.name}",
        )

        return {
            "correct": True,
            "attempts_left": 0,
            "earned": foreigner.payout_amount_usd,
            "chat_status": "completed",
            "message": f"Correct! You earned ${foreigner.payout_amount_usd:.2f}!",
        }
    else:
        chat.attempts_left -= 1
        if chat.attempts_left <= 0:
            chat.status = "failed"
            await db.commit()
            return {
                "correct": False,
                "attempts_left": 0,
                "earned": 0,
                "chat_status": "failed",
                "message": "Wrong answer. No attempts left. Chat closed.",
            }
        else:
            await db.commit()
            return {
                "correct": False,
                "attempts_left": chat.attempts_left,
                "earned": 0,
                "chat_status": "active",
                "message": f"Wrong answer, try again. {chat.attempts_left} attempt(s) left.",
            }


async def get_user_chats(db: AsyncSession, user_id: str, limit: int = 10):
    result = await db.execute(
        select(Chat, Foreigner)
        .join(Foreigner, Chat.foreigner_id == Foreigner.id)
        .where(Chat.user_id == user_id)
        .order_by(Chat.created_at.desc())
        .limit(limit)
    )
    rows = result.all()
    return [
        {
            "id": str(chat.id),
            "foreigner_id": str(foreigner.id),
            "foreigner_name": foreigner.name,
            "foreigner_photo": foreigner.photo_url,
            "foreigner_country": foreigner.country,
            "status": chat.status,
            "attempts_left": chat.attempts_left,
            "question": foreigner.question if chat.status in ("paid", "active") else None,
            "points_earned": chat.points_earned,
            "created_at": chat.created_at,
            "completed_at": chat.completed_at,
        }
        for chat, foreigner in rows
    ]


async def get_chat_detail(db: AsyncSession, user_id: str, chat_id: str):
    result = await db.execute(
        select(Chat, Foreigner)
        .join(Foreigner, Chat.foreigner_id == Foreigner.id)
        .where(Chat.id == chat_id, Chat.user_id == user_id)
    )
    row = result.one_or_none()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat not found")

    chat, foreigner = row
    return {
        "id": str(chat.id),
        "foreigner_id": str(foreigner.id),
        "foreigner_name": foreigner.name,
        "foreigner_photo": foreigner.photo_url,
        "foreigner_country": foreigner.country,
        "status": chat.status,
        "attempts_left": chat.attempts_left,
        "question": foreigner.question,
        "correct_answer": foreigner.correct_answer if chat.status == "completed" else None,
        "points_earned": chat.points_earned,
        "created_at": chat.created_at,
        "completed_at": chat.completed_at,
    }

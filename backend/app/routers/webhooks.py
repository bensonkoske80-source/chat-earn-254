from fastapi import APIRouter, Request
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends

from app.database import get_db
from app.services.chat_service import confirm_chat_payment

router = APIRouter(prefix="/api/webhooks", tags=["Webhooks"])


@router.post("/intasend")
async def intasend_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    payload = await request.json()
    invoice_id = payload.get("invoice_id") or (payload.get("invoice") or {}).get("invoice_id")
    status = payload.get("status") or (payload.get("invoice") or {}).get("state")

    if status in ("COMPLETE", "COMPLETED") and invoice_id:
        await confirm_chat_payment(db, invoice_id)

    return {"ok": True}

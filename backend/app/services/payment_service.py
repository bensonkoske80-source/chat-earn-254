import httpx
from app.config import settings


async def send_stk_push(phone: str, amount: float, api_ref: str) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        payload = {
            "phone_number": phone,
            "amount": int(amount),
            "currency": "KES",
            "api_ref": api_ref,
            "narrative": "ChatAfrica - Start Chat",
        }
        headers = {
            "Authorization": f"Bearer {settings.INTASEND_SECRET_KEY}",
            "Content-Type": "application/json",
        }
        resp = await client.post(
            f"{settings.INTASEND_BASE_URL}/api/v1/payment/mpesa/stk/",
            json=payload,
            headers=headers,
        )
        return resp.json()


async def send_b2c_payout(name: str, phone: str, amount_kes: float, narrative: str) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        payload = {
            "currency": "KES",
            "requires_approval": "NO",
            "transactions": [
                {
                    "name": name,
                    "account": phone,
                    "amount": int(amount_kes),
                    "narrative": narrative,
                }
            ],
        }
        headers = {
            "Authorization": f"Bearer {settings.INTASEND_SECRET_KEY}",
            "Content-Type": "application/json",
        }
        resp = await client.post(
            f"{settings.INTASEND_BASE_URL}/api/v1/send-money/initiate/",
            json=payload,
            headers=headers,
        )
        return resp.json()

import httpx
from app.config import settings


async def get_usd_to_kes_rate() -> float:
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(
                f"https://v6.exchangerate-api.com/v6/{settings.EXCHANGE_RATE_API_KEY}/latest/USD"
            )
            data = resp.json()
            if resp.status_code == 200 and data.get("result") == "success":
                return data["conversion_rates"].get("KES", settings.DEFAULT_USD_TO_KES)
    except Exception:
        pass
    return settings.DEFAULT_USD_TO_KES

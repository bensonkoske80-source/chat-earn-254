from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.foreigner import Foreigner
from app.schemas.foreigner import ForeignerResponse

router = APIRouter(prefix="/api/foreigners", tags=["Foreigners"])


@router.get("", response_model=list[ForeignerResponse])
async def list_foreigners(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Foreigner).where(Foreigner.is_active == True))
    foreigners = result.scalars().all()
    return [
        ForeignerResponse(
            id=str(f.id),
            name=f.name,
            photo_url=f.photo_url,
            country=f.country,
            is_active=f.is_active,
        )
        for f in foreigners
    ]

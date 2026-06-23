from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.models.user import User
from app.models.wallet import Wallet
from app.utils.security import hash_password, verify_password, create_access_token


async def register_user(db: AsyncSession, username: str, phone: str, password: str, role: str) -> dict:
    existing = await db.execute(select(User).where((User.phone == phone) | (User.username == username)))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Phone or username already exists")

    user = User(
        username=username,
        phone=phone,
        password_hash=hash_password(password),
        role=role,
    )
    db.add(user)
    await db.flush()

    wallet = Wallet(user_id=user.id)
    db.add(wallet)
    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": str(user.id)})
    return {
        "access_token": token,
        "user": {
            "id": str(user.id),
            "username": user.username,
            "phone": user.phone,
            "role": user.role,
            "photo_url": user.photo_url,
            "country": user.country,
        },
    }


async def login_user(db: AsyncSession, phone: str, password: str) -> dict:
    result = await db.execute(select(User).where(User.phone == phone))
    user = result.scalar_one_or_none()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token({"sub": str(user.id)})
    return {
        "access_token": token,
        "user": {
            "id": str(user.id),
            "username": user.username,
            "phone": user.phone,
            "role": user.role,
            "photo_url": user.photo_url,
            "country": user.country,
        },
    }

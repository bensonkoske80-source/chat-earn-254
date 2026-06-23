from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.schemas.chat import ChatStartResponse, AnswerRequest, AnswerResponse, ChatResponse
from app.services.chat_service import start_chat, answer_question, get_user_chats, get_chat_detail
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/chats", tags=["Chats"])


@router.post("/start")
async def start_new_chat(
    foreigner_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await start_chat(db, user, foreigner_id)
    return result


@router.get("", response_model=list[ChatResponse])
async def list_chats(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    chats = await get_user_chats(db, str(user.id))
    return chats


@router.get("/{chat_id}")
async def get_chat(
    chat_id: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await get_chat_detail(db, str(user.id), chat_id)


@router.post("/{chat_id}/answer", response_model=AnswerResponse)
async def submit_answer(
    chat_id: str,
    req: AnswerRequest,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await answer_question(db, user, chat_id, req.answer)

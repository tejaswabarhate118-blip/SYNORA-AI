from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.schemas.subscription import ChatQuery, ChatResponse
from app.services.chatbot_service import ChatbotService

router = APIRouter()

@router.post("/query", response_model=ChatResponse)
def chat_with_finance_bot(
    query_in: ChatQuery,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = ChatbotService.ask(db, current_user.id, query_in.message)
    return ChatResponse(
        query=result["query"],
        response=result["response"],
        intent=result.get("intent")
    )

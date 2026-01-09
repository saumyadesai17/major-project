"""
AI Chat Endpoints
"""

from fastapi import APIRouter

from app.models.sql import ChatRequest, ChatResponse
from app.services.ai_agent import get_ai_service

router = APIRouter()


@router.post("/message", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """
    Send a message to the AI assistant
    
    The assistant can help with:
    - Database optimization questions
    - Query analysis and suggestions
    - Schema design advice
    - Performance troubleshooting
    """
    ai_service = get_ai_service()
    
    response = await ai_service.chat(
        message=request.message,
        context=request.context
    )
    
    return response


@router.get("/suggestions")
async def get_suggestions():
    """
    Get suggested questions for the AI assistant
    """
    return {
        "suggestions": [
            "How can I optimize slow queries?",
            "What indexes should I create?",
            "Analyze my database schema",
            "Explain query execution plans",
            "Help me troubleshoot performance issues",
            "Best practices for JOIN optimization"
        ]
    }

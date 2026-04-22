from fastapi import APIRouter, HTTPException
from app.services.chat_service import ChatService
from app.schemas.chat import ChatRequest, ChatResponse

router = APIRouter()

chat_service = ChatService()

@router.post("/query")
async def chat_query(request: ChatRequest):
    """Ask questions about your data using natural language"""
    try:
        response = chat_service.process_query(request.file_id, request.query)
        return response
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/suggestions/{file_id}")
async def get_query_suggestions(file_id: str):
    """Get suggested questions for the dataset"""
    try:
        suggestions = chat_service.get_suggestions(file_id)
        return {"suggestions": suggestions}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

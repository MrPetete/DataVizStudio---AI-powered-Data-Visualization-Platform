from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ChatRequest(BaseModel):
    file_id: str
    query: str

class ChatResponse(BaseModel):
    query: str
    answer: str
    chart_type: Optional[str] = None
    chart_data: Optional[Dict[str, Any]] = None
    sql_query: Optional[str] = None

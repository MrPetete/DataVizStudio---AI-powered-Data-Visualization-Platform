from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

class DataPreview(BaseModel):
    file_id: str
    columns: List[str]
    data: List[Dict[str, Any]]
    total_rows: int
    preview_rows: int

class DataInfo(BaseModel):
    file_id: str
    filename: str
    rows: int
    columns: int
    column_types: Dict[str, str]
    memory_usage: str
    uploaded_at: datetime

class ColumnInfo(BaseModel):
    name: str
    dtype: str
    non_null_count: int
    null_count: int
    unique_count: Optional[int] = None

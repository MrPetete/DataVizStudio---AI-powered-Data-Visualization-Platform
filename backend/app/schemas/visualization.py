from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ChartConfig(BaseModel):
    file_id: str
    chart_type: str
    x_column: Optional[str] = None
    y_columns: Optional[List[str]] = None
    group_by: Optional[str] = None
    title: Optional[str] = None
    filters: Optional[Dict[str, Any]] = None

class ChartRecommendation(BaseModel):
    chart_type: str
    chart_name: str
    confidence: float
    reason: str
    suggested_columns: Dict[str, List[str]]

class VisualizationResponse(BaseModel):
    file_id: str
    chart_type: str
    data: Dict[str, Any]
    config: Dict[str, Any]

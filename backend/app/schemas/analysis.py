from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class StatisticalSummary(BaseModel):
    file_id: str
    numeric_stats: Dict[str, Dict[str, Any]]
    categorical_stats: Dict[str, Dict[str, Any]]
    missing_values: Dict[str, int]

class AnomalyResult(BaseModel):
    file_id: str
    method: str
    anomalies: List[Dict[str, Any]]
    anomaly_count: int
    threshold: float

class Insight(BaseModel):
    title: str
    description: str
    type: str  # "trend", "correlation", "outlier", "distribution"
    confidence: float
    data: Optional[Dict[str, Any]] = None

class InsightsResponse(BaseModel):
    file_id: str
    insights: List[Insight]
    summary: str

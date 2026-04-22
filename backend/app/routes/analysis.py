from fastapi import APIRouter, HTTPException
from app.services.analysis_service import AnalysisService
from app.schemas.analysis import StatisticalSummary, AnomalyResult

router = APIRouter()

analysis_service = AnalysisService()

@router.get("/statistics/{file_id}")
async def get_statistics(file_id: str):
    """Get statistical summary of dataset"""
    try:
        stats = analysis_service.get_statistics(file_id)
        return stats
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/anomalies/{file_id}")
async def detect_anomalies(file_id: str, method: str = "zscore"):
    """Detect anomalies in dataset"""
    try:
        anomalies = analysis_service.detect_anomalies(file_id, method)
        return anomalies
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/insights/{file_id}")
async def generate_insights(file_id: str):
    """Generate AI-powered insights from data"""
    try:
        insights = analysis_service.generate_insights(file_id)
        return insights
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/correlations/{file_id}")
async def get_correlations(file_id: str):
    """Get correlation matrix for numerical columns"""
    try:
        correlations = analysis_service.get_correlations(file_id)
        return correlations
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

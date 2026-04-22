from fastapi import APIRouter, HTTPException
from app.services.visualization_service import VisualizationService
from app.schemas.visualization import ChartConfig, ChartRecommendation

router = APIRouter()

viz_service = VisualizationService()

@router.get("/recommend/{file_id}")
async def get_recommendations(file_id: str):
    """Get AI-recommended chart types for dataset"""
    try:
        recommendations = viz_service.get_recommendations(file_id)
        return recommendations
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/render")
async def render_chart(config: ChartConfig):
    """Render a chart based on configuration"""
    try:
        chart_data = viz_service.render_chart(config)
        return chart_data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/chart-types")
async def get_chart_types():
    """Get available chart types"""
    return {
        "chart_types": [
            {"id": "bar", "name": "Bar Chart", "description": "Compare values across categories"},
            {"id": "line", "name": "Line Chart", "description": "Show trends over time"},
            {"id": "scatter", "name": "Scatter Plot", "description": "Show relationship between variables"},
            {"id": "pie", "name": "Pie Chart", "description": "Show proportions of a whole"},
            {"id": "heatmap", "name": "Heatmap", "description": "Show density or correlation"},
            {"id": "histogram", "name": "Histogram", "description": "Show distribution of a variable"},
            {"id": "box", "name": "Box Plot", "description": "Show distribution and outliers"},
            {"id": "area", "name": "Area Chart", "description": "Show cumulative trends"}
        ]
    }

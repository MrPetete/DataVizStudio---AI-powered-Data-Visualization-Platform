import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional
from app.services.data_service import DataService
from app.schemas.visualization import ChartConfig, ChartRecommendation, VisualizationResponse

class VisualizationService:
    """Service for visualization recommendations and rendering"""
    
    def __init__(self):
        self.data_service = DataService()
    
    def get_recommendations(self, file_id: str) -> List[ChartRecommendation]:
        """Get AI-recommended chart types for dataset"""
        df = self.data_service.get_dataframe(file_id)
        recommendations = []
        
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
        datetime_cols = df.select_dtypes(include=['datetime64[ns]']).columns.tolist()
        
        # Time series recommendation
        if datetime_cols and numeric_cols:
            recommendations.append(ChartRecommendation(
                chart_type="line",
                chart_name="Line Chart",
                confidence=0.95,
                reason="Dataset contains date/time and numeric columns, ideal for showing trends over time",
                suggested_columns={"x": datetime_cols, "y": numeric_cols}
            ))
        
        # Comparison recommendation
        if categorical_cols and numeric_cols:
            recommendations.append(ChartRecommendation(
                chart_type="bar",
                chart_name="Bar Chart",
                confidence=0.9,
                reason="Categorical and numeric columns detected, good for comparing values across categories",
                suggested_columns={"x": categorical_cols[:3], "y": numeric_cols}
            ))
        
        # Distribution recommendation
        if len(numeric_cols) >= 1:
            recommendations.append(ChartRecommendation(
                chart_type="histogram",
                chart_name="Histogram",
                confidence=0.85,
                reason="Numeric columns available for distribution analysis",
                suggested_columns={"x": numeric_cols}
            ))
        
        # Correlation recommendation
        if len(numeric_cols) >= 2:
            recommendations.append(ChartRecommendation(
                chart_type="scatter",
                chart_name="Scatter Plot",
                confidence=0.85,
                reason="Multiple numeric columns allow for relationship analysis",
                suggested_columns={"x": numeric_cols, "y": numeric_cols}
            ))
            
            recommendations.append(ChartRecommendation(
                chart_type="heatmap",
                chart_name="Correlation Heatmap",
                confidence=0.8,
                reason="Multiple numeric columns enable correlation matrix visualization",
                suggested_columns={"values": numeric_cols}
            ))
        
        # Proportion recommendation
        if categorical_cols:
            high_cardinality = [c for c in categorical_cols if df[c].nunique() <= 10]
            if high_cardinality:
                recommendations.append(ChartRecommendation(
                    chart_type="pie",
                    chart_name="Pie Chart",
                    confidence=0.7,
                    reason="Low-cardinality categorical columns suitable for proportion visualization",
                    suggested_columns={"category": high_cardinality}
                ))
        
        # Box plot for outlier detection
        if categorical_cols and numeric_cols:
            recommendations.append(ChartRecommendation(
                chart_type="box",
                chart_name="Box Plot",
                confidence=0.75,
                reason="Combination of categorical and numeric data enables distribution comparison and outlier detection",
                suggested_columns={"x": categorical_cols[:3], "y": numeric_cols}
            ))
        
        # Sort by confidence
        recommendations.sort(key=lambda x: x.confidence, reverse=True)
        
        return [r.dict() for r in recommendations[:6]]
    
    def render_chart(self, config: ChartConfig) -> VisualizationResponse:
        """Render chart data based on configuration"""
        df = self.data_service.get_dataframe(config.file_id)
        
        chart_data = self._prepare_chart_data(df, config)
        
        return VisualizationResponse(
            file_id=config.file_id,
            chart_type=config.chart_type,
            data=chart_data,
            config={
                "x_column": config.x_column,
                "y_columns": config.y_columns,
                "group_by": config.group_by,
                "title": config.title or f"{config.chart_type.title()} Chart"
            }
        )
    
    def _prepare_chart_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        """Prepare data for chart rendering"""
        chart_type = config.chart_type
        
        if chart_type == "bar":
            return self._prepare_bar_data(df, config)
        elif chart_type == "line":
            return self._prepare_line_data(df, config)
        elif chart_type == "scatter":
            return self._prepare_scatter_data(df, config)
        elif chart_type == "histogram":
            return self._prepare_histogram_data(df, config)
        elif chart_type == "heatmap":
            return self._prepare_heatmap_data(df, config)
        elif chart_type == "pie":
            return self._prepare_pie_data(df, config)
        elif chart_type == "box":
            return self._prepare_box_data(df, config)
        elif chart_type == "area":
            return self._prepare_area_data(df, config)
        else:
            return {"error": f"Unknown chart type: {chart_type}"}
    
    def _prepare_bar_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        if config.x_column and config.y_columns:
            grouped = df.groupby(config.x_column)[config.y_columns].mean().reset_index()
            return {
                "labels": grouped[config.x_column].tolist(),
                "datasets": [
                    {"label": col, "data": grouped[col].tolist()}
                    for col in config.y_columns
                ]
            }
        return {"error": "Missing x_column or y_columns"}
    
    def _prepare_line_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        if config.x_column and config.y_columns:
            sorted_df = df.sort_values(config.x_column)
            return {
                "labels": sorted_df[config.x_column].astype(str).tolist(),
                "datasets": [
                    {"label": col, "data": sorted_df[col].tolist()}
                    for col in config.y_columns
                ]
            }
        return {"error": "Missing x_column or y_columns"}
    
    def _prepare_scatter_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        if config.x_column and config.y_columns:
            return {
                "x": df[config.x_column].tolist(),
                "y": df[config.y_columns[0]].tolist(),
                "labels": df[config.x_column].astype(str).tolist()
            }
        return {"error": "Missing x_column or y_columns"}
    
    def _prepare_histogram_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        if config.x_column:
            values = df[config.x_column].dropna()
            counts, bins = np.histogram(values, bins='auto')
            return {
                "bins": bins.tolist(),
                "counts": counts.tolist(),
                "column": config.x_column
            }
        return {"error": "Missing x_column"}
    
    def _prepare_heatmap_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        numeric_df = df.select_dtypes(include=[np.number])
        corr_matrix = numeric_df.corr()
        return {
            "columns": corr_matrix.columns.tolist(),
            "data": corr_matrix.values.tolist()
        }
    
    def _prepare_pie_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        if config.x_column:
            value_counts = df[config.x_column].value_counts()
            return {
                "labels": value_counts.index.astype(str).tolist(),
                "values": value_counts.values.tolist()
            }
        return {"error": "Missing x_column"}
    
    def _prepare_box_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        if config.x_column and config.y_columns:
            groups = df[config.x_column].unique().tolist()
            datasets = []
            for group in groups:
                subset = df[df[config.x_column] == group]
                for y_col in config.y_columns:
                    datasets.append({
                        "label": f"{y_col} ({group})",
                        "data": subset[y_col].dropna().tolist()
                    })
            return {"datasets": datasets}
        return {"error": "Missing x_column or y_columns"}
    
    def _prepare_area_data(self, df: pd.DataFrame, config: ChartConfig) -> Dict[str, Any]:
        return self._prepare_line_data(df, config)

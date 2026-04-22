import re
import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional
from app.services.data_service import DataService
from app.schemas.chat import ChatResponse

class ChatService:
    """Service for natural language data queries"""
    
    def __init__(self):
        self.data_service = DataService()
    
    def process_query(self, file_id: str, query: str) -> ChatResponse:
        """Process a natural language query about the data"""
        df = self.data_service.get_dataframe(file_id)
        query_lower = query.lower()
        
        # Pattern matching for common query types
        if any(word in query_lower for word in ["average", "mean", "avg"]):
            return self._handle_aggregate_query(df, query, "mean")
        elif any(word in query_lower for word in ["sum", "total"]):
            return self._handle_aggregate_query(df, query, "sum")
        elif any(word in query_lower for word in ["count", "how many"]):
            return self._handle_count_query(df, query)
        elif any(word in query_lower for word in ["max", "maximum", "highest"]):
            return self._handle_extreme_query(df, query, "max")
        elif any(word in query_lower for word in ["min", "minimum", "lowest"]):
            return self._handle_extreme_query(df, query, "min")
        elif "correlation" in query_lower or "correlate" in query_lower:
            return self._handle_correlation_query(df, query)
        elif "distribution" in query_lower or "histogram" in query_lower:
            return self._handle_distribution_query(df, query)
        elif "trend" in query_lower or "over time" in query_lower:
            return self._handle_trend_query(df, query)
        else:
            return self._handle_general_query(df, query)
    
    def _handle_aggregate_query(self, df: pd.DataFrame, query: str, agg_type: str) -> ChatResponse:
        """Handle aggregation queries (mean, sum, etc.)"""
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        # Try to extract column name from query
        target_col = None
        for col in numeric_cols:
            if col.lower() in query.lower():
                target_col = col
                break
        
        if target_col:
            value = df[target_col].mean() if agg_type == "mean" else df[target_col].sum()
            return ChatResponse(
                query=query,
                answer=f"The {agg_type} of {target_col} is {value:.2f}",
                chart_type="bar",
                chart_data={
                    "labels": [agg_type.title()],
                    "datasets": [{"label": target_col, "data": [value]}]
                }
            )
        else:
            # Return aggregates for all numeric columns
            results = {}
            for col in numeric_cols[:5]:  # Limit to 5 columns
                if agg_type == "mean":
                    results[col] = float(df[col].mean())
                else:
                    results[col] = float(df[col].sum())
            
            return ChatResponse(
                query=query,
                answer=f"Here are the {agg_type} values: " + ", ".join([f"{k}: {v:.2f}" for k, v in results.items()]),
                chart_type="bar",
                chart_data={
                    "labels": list(results.keys()),
                    "datasets": [{"label": agg_type.title(), "data": list(results.values())}]
                }
            )
    
    def _handle_count_query(self, df: pd.DataFrame, query: str) -> ChatResponse:
        """Handle count queries"""
        total_rows = len(df)
        
        # Check for specific condition
        if "where" in query.lower() or "with" in query.lower():
            # Simple condition parsing (very basic)
            for col in df.columns:
                if col.lower() in query.lower():
                    unique_vals = df[col].unique()[:10]
                    for val in unique_vals:
                        if str(val).lower() in query.lower():
                            count = len(df[df[col] == val])
                            return ChatResponse(
                                query=query,
                                answer=f"Found {count} rows where {col} = {val}",
                                chart_type="pie",
                                chart_data={
                                    "labels": [f"{col} = {val}", "Others"],
                                    "values": [count, total_rows - count]
                                }
                            )
        
        return ChatResponse(
            query=query,
            answer=f"The dataset contains {total_rows} rows and {len(df.columns)} columns",
            chart_type=None
        )
    
    def _handle_extreme_query(self, df: pd.DataFrame, query: str, extreme_type: str) -> ChatResponse:
        """Handle max/min queries"""
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        target_col = None
        for col in numeric_cols:
            if col.lower() in query.lower():
                target_col = col
                break
        
        if target_col:
            if extreme_type == "max":
                value = df[target_col].max()
                idx = df[target_col].idxmax()
            else:
                value = df[target_col].min()
                idx = df[target_col].idxmin()
            
            return ChatResponse(
                query=query,
                answer=f"The {extreme_type}imum value of {target_col} is {value:.2f}",
                chart_type="scatter",
                chart_data={
                    "x": [idx],
                    "y": [value],
                    "labels": [f"{extreme_type.title()}: {value:.2f}"]
                }
            )
        
        return ChatResponse(
            query=query,
            answer="Please specify which column you want to analyze",
            chart_type=None
        )
    
    def _handle_correlation_query(self, df: pd.DataFrame, query: str) -> ChatResponse:
        """Handle correlation queries"""
        numeric_df = df.select_dtypes(include=[np.number])
        
        if len(numeric_df.columns) < 2:
            return ChatResponse(
                query=query,
                answer="Not enough numeric columns for correlation analysis",
                chart_type=None
            )
        
        corr_matrix = numeric_df.corr()
        
        # Find strongest correlation
        max_corr = 0
        col1, col2 = None, None
        for i in range(len(corr_matrix.columns)):
            for j in range(i + 1, len(corr_matrix.columns)):
                if abs(corr_matrix.iloc[i, j]) > abs(max_corr):
                    max_corr = corr_matrix.iloc[i, j]
                    col1 = corr_matrix.columns[i]
                    col2 = corr_matrix.columns[j]
        
        return ChatResponse(
            query=query,
            answer=f"The strongest correlation is between {col1} and {col2} with r = {max_corr:.3f}",
            chart_type="heatmap",
            chart_data={
                "columns": corr_matrix.columns.tolist(),
                "data": corr_matrix.values.tolist()
            }
        )
    
    def _handle_distribution_query(self, df: pd.DataFrame, query: str) -> ChatResponse:
        """Handle distribution queries"""
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        target_col = None
        for col in numeric_cols:
            if col.lower() in query.lower():
                target_col = col
                break
        
        if target_col:
            values = df[target_col].dropna()
            counts, bins = np.histogram(values, bins='auto')
            return ChatResponse(
                query=query,
                answer=f"Distribution of {target_col}: mean={values.mean():.2f}, std={values.std():.2f}, median={values.median():.2f}",
                chart_type="histogram",
                chart_data={
                    "bins": bins.tolist(),
                    "counts": counts.tolist(),
                    "column": target_col
                }
            )
        
        return ChatResponse(
            query=query,
            answer="Please specify which column's distribution you want to see",
            chart_type=None
        )
    
    def _handle_trend_query(self, df: pd.DataFrame, query: str) -> ChatResponse:
        """Handle trend over time queries"""
        datetime_cols = df.select_dtypes(include=['datetime64[ns]']).columns.tolist()
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        
        if not datetime_cols:
            return ChatResponse(
                query=query,
                answer="No date/time columns found in the dataset",
                chart_type=None
            )
        
        time_col = datetime_cols[0]
        value_col = numeric_cols[0] if numeric_cols else None
        
        if value_col:
            sorted_df = df.sort_values(time_col)
            return ChatResponse(
                query=query,
                answer=f"Showing trend of {value_col} over {time_col}",
                chart_type="line",
                chart_data={
                    "labels": sorted_df[time_col].astype(str).tolist(),
                    "datasets": [{"label": value_col, "data": sorted_df[value_col].tolist()}]
                }
            )
        
        return ChatResponse(
            query=query,
            answer="Found time column but no numeric values to plot",
            chart_type=None
        )
    
    def _handle_general_query(self, df: pd.DataFrame, query: str) -> ChatResponse:
        """Handle general queries"""
        return ChatResponse(
            query=query,
            answer=f"I can help you analyze this dataset. Try asking about averages, sums, counts, correlations, distributions, or trends. The dataset has {len(df)} rows and {len(df.columns)} columns.",
            chart_type=None
        )
    
    def get_suggestions(self, file_id: str) -> List[str]:
        """Get suggested questions for the dataset"""
        df = self.data_service.get_dataframe(file_id)
        suggestions = []
        
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
        datetime_cols = df.select_dtypes(include=['datetime64[ns]']).columns.tolist()
        
        if numeric_cols:
            col = numeric_cols[0]
            suggestions.append(f"What is the average {col}?")
            suggestions.append(f"Show me the distribution of {col}")
            suggestions.append(f"What is the maximum {col}?")
        
        if len(numeric_cols) >= 2:
            suggestions.append(f"Show me the correlation between {numeric_cols[0]} and {numeric_cols[1]}")
        
        if datetime_cols and numeric_cols:
            suggestions.append(f"Show me the trend of {numeric_cols[0]} over time")
        
        if categorical_cols:
            col = categorical_cols[0]
            suggestions.append(f"How many rows have each {col}?")
        
        if not suggestions:
            suggestions = [
                "Show me statistics for all columns",
                "What insights can you find?",
                "Show me data anomalies"
            ]
        
        return suggestions[:5]

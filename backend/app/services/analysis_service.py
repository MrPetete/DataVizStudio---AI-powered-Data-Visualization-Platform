import pandas as pd
import numpy as np
from scipy import stats
from typing import Dict, List, Any
from app.services.data_service import DataService
from app.schemas.analysis import StatisticalSummary, AnomalyResult, Insight, InsightsResponse

class AnalysisService:
    """Service for statistical analysis and insights"""
    
    def __init__(self):
        self.data_service = DataService()
    
    def get_statistics(self, file_id: str) -> StatisticalSummary:
        """Get statistical summary of dataset"""
        df = self.data_service.get_dataframe(file_id)
        
        numeric_stats = {}
        categorical_stats = {}
        missing_values = {}
        
        for col in df.columns:
            missing_values[col] = int(df[col].isnull().sum())
            
            if pd.api.types.is_numeric_dtype(df[col]):
                numeric_stats[col] = {
                    "mean": float(df[col].mean()) if not df[col].isnull().all() else None,
                    "std": float(df[col].std()) if not df[col].isnull().all() else None,
                    "min": float(df[col].min()) if not df[col].isnull().all() else None,
                    "max": float(df[col].max()) if not df[col].isnull().all() else None,
                    "median": float(df[col].median()) if not df[col].isnull().all() else None,
                    "skewness": float(df[col].skew()) if not df[col].isnull().all() else None
                }
            else:
                categorical_stats[col] = {
                    "unique_count": int(df[col].nunique()),
                    "most_common": df[col].value_counts().head(5).to_dict(),
                    "mode": str(df[col].mode().iloc[0]) if len(df[col].mode()) > 0 else None
                }
        
        return StatisticalSummary(
            file_id=file_id,
            numeric_stats=numeric_stats,
            categorical_stats=categorical_stats,
            missing_values=missing_values
        )
    
    def detect_anomalies(self, file_id: str, method: str = "zscore") -> AnomalyResult:
        """Detect anomalies in numeric columns"""
        df = self.data_service.get_dataframe(file_id)
        anomalies = []
        
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        for col in numeric_cols:
            if method == "zscore":
                z_scores = np.abs(stats.zscore(df[col].dropna()))
                anomaly_indices = np.where(z_scores > 3)[0]
                threshold = 3.0
            elif method == "iqr":
                Q1 = df[col].quantile(0.25)
                Q3 = df[col].quantile(0.75)
                IQR = Q3 - Q1
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                anomaly_mask = (df[col] < lower_bound) | (df[col] > upper_bound)
                anomaly_indices = df.index[anomaly_mask].tolist()
                threshold = 1.5
            else:
                raise ValueError(f"Unknown method: {method}")
            
            for idx in anomaly_indices[:10]:  # Limit to 10 per column
                anomalies.append({
                    "column": col,
                    "index": int(idx),
                    "value": float(df[col].iloc[idx]),
                    "method": method
                })
        
        return AnomalyResult(
            file_id=file_id,
            method=method,
            anomalies=anomalies,
            anomaly_count=len(anomalies),
            threshold=threshold
        )
    
    def get_correlations(self, file_id: str) -> Dict[str, Any]:
        """Get correlation matrix for numerical columns"""
        df = self.data_service.get_dataframe(file_id)
        numeric_df = df.select_dtypes(include=[np.number])
        
        if len(numeric_df.columns) < 2:
            return {"correlation_matrix": [], "strong_correlations": []}
        
        corr_matrix = numeric_df.corr()
        strong_correlations = []
        
        for i in range(len(corr_matrix.columns)):
            for j in range(i + 1, len(corr_matrix.columns)):
                col1 = corr_matrix.columns[i]
                col2 = corr_matrix.columns[j]
                corr_value = corr_matrix.iloc[i, j]
                if abs(corr_value) > 0.7:  # Strong correlation threshold
                    strong_correlations.append({
                        "column1": col1,
                        "column2": col2,
                        "correlation": float(corr_value),
                        "strength": "strong" if abs(corr_value) > 0.8 else "moderate"
                    })
        
        return {
            "correlation_matrix": corr_matrix.to_dict(),
            "strong_correlations": strong_correlations
        }
    
    def generate_insights(self, file_id: str) -> InsightsResponse:
        """Generate AI-powered insights from data"""
        df = self.data_service.get_dataframe(file_id)
        insights = []
        
        # Numeric column insights
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        for col in numeric_cols:
            col_data = df[col].dropna()
            if len(col_data) < 2:
                continue
            
            # Distribution insight
            skewness = col_data.skew()
            if abs(skewness) > 1:
                insights.append(Insight(
                    title=f"{col} is {'positively' if skewness > 0 else 'negatively'} skewed",
                    description=f"The distribution of {col} has a skewness of {skewness:.2f}, indicating a {'right' if skewness > 0 else 'left'}-tailed distribution.",
                    type="distribution",
                    confidence=0.8 if abs(skewness) > 2 else 0.6,
                    data={"skewness": float(skewness)}
                ))
            
            # Outlier insight
            z_scores = np.abs(stats.zscore(col_data))
            outlier_count = np.sum(z_scores > 3)
            if outlier_count > 0:
                insights.append(Insight(
                    title=f"{outlier_count} potential outliers in {col}",
                    description=f"Found {outlier_count} values more than 3 standard deviations from the mean.",
                    type="outlier",
                    confidence=0.7,
                    data={"outlier_count": int(outlier_count)}
                ))
        
        # Correlation insights
        if len(numeric_cols) >= 2:
            corr_matrix = df[numeric_cols].corr()
            for i in range(len(numeric_cols)):
                for j in range(i + 1, len(numeric_cols)):
                    col1, col2 = numeric_cols[i], numeric_cols[j]
                    corr = corr_matrix.iloc[i, j]
                    if abs(corr) > 0.7:
                        insights.append(Insight(
                            title=f"Strong {'positive' if corr > 0 else 'negative'} correlation between {col1} and {col2}",
                            description=f"These variables have a correlation coefficient of {corr:.2f}, suggesting they {'increase together' if corr > 0 else 'move in opposite directions'}.",
                            type="correlation",
                            confidence=0.85 if abs(corr) > 0.85 else 0.7,
                            data={"correlation": float(corr), "columns": [col1, col2]}
                        ))
        
        # Missing value insights
        missing_pct = df.isnull().sum() / len(df) * 100
        high_missing = missing_pct[missing_pct > 10]
        for col, pct in high_missing.items():
            insights.append(Insight(
                title=f"High missing rate in {col}",
                description=f"{pct:.1f}% of values are missing in {col}. Consider imputation or removal.",
                type="data_quality",
                confidence=0.9,
                data={"missing_percentage": float(pct)}
            ))
        
        # Sort by confidence and take top insights
        insights.sort(key=lambda x: x.confidence, reverse=True)
        top_insights = insights[:10]
        
        summary = self._generate_summary(df, top_insights)
        
        return InsightsResponse(
            file_id=file_id,
            insights=[i.dict() for i in top_insights],
            summary=summary
        )
    
    def _generate_summary(self, df: pd.DataFrame, insights: List[Insight]) -> str:
        """Generate a natural language summary"""
        summary_parts = []
        summary_parts.append(f"Dataset contains {len(df)} rows and {len(df.columns)} columns.")
        
        numeric_count = len(df.select_dtypes(include=[np.number]).columns)
        if numeric_count > 0:
            summary_parts.append(f"There are {numeric_count} numerical columns available for analysis.")
        
        if insights:
            key_insight = insights[0]
            summary_parts.append(f"Key finding: {key_insight.title.lower()}.")
        
        return " ".join(summary_parts)

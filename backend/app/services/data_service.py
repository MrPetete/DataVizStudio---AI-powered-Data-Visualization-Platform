import pandas as pd
import numpy as np
import json
import uuid
from typing import Dict, List, Any, Optional
from fastapi import UploadFile
from app.schemas.data import DataPreview, DataInfo, ColumnInfo
from datetime import datetime

class DataService:
    """Service for data loading and management"""
    
    def __init__(self):
        self.datasets: Dict[str, Dict[str, Any]] = {}
    
    async def load_file(self, file: UploadFile) -> str:
        """Load a file into memory"""
        file_id = str(uuid.uuid4())
        content = await file.read()
        filename = file.filename or "unknown"
        extension = filename.split('.')[-1].lower()
        
        # Parse based on file type
        if extension == 'csv':
            df = pd.read_csv(pd.io.common.BytesIO(content))
        elif extension in ['xlsx', 'xls']:
            df = pd.read_excel(pd.io.common.BytesIO(content))
        elif extension == 'json':
            df = pd.read_json(pd.io.common.BytesIO(content))
        else:
            raise ValueError(f"Unsupported file type: {extension}")
        
        # Store dataset
        self.datasets[file_id] = {
            "filename": filename,
            "dataframe": df,
            "uploaded_at": datetime.now(),
            "column_types": self._infer_column_types(df)
        }
        
        return file_id
    
    def _infer_column_types(self, df: pd.DataFrame) -> Dict[str, str]:
        """Infer semantic column types"""
        types = {}
        for col in df.columns:
            dtype = str(df[col].dtype)
            if dtype.startswith('int') or dtype.startswith('float'):
                types[col] = 'numeric'
            elif dtype == 'object':
                # Check if it's a date
                try:
                    pd.to_datetime(df[col].dropna().head(10))
                    types[col] = 'datetime'
                except:
                    # Check cardinality for categorical
                    unique_ratio = df[col].nunique() / len(df)
                    if unique_ratio < 0.1 and df[col].nunique() < 50:
                        types[col] = 'categorical'
                    else:
                        types[col] = 'text'
            elif dtype == 'datetime64[ns]':
                types[col] = 'datetime'
            else:
                types[col] = 'other'
        return types
    
    def get_preview(self, file_id: str, limit: int = 100) -> DataPreview:
        """Get data preview"""
        if file_id not in self.datasets:
            raise ValueError("Dataset not found")
        
        df = self.datasets[file_id]["dataframe"]
        preview_df = df.head(limit)
        
        return DataPreview(
            file_id=file_id,
            columns=list(df.columns),
            data=preview_df.to_dict('records'),
            total_rows=len(df),
            preview_rows=len(preview_df)
        )
    
    def get_data_info(self, file_id: str) -> DataInfo:
        """Get dataset information"""
        if file_id not in self.datasets:
            raise ValueError("Dataset not found")
        
        dataset = self.datasets[file_id]
        df = dataset["dataframe"]
        
        return DataInfo(
            file_id=file_id,
            filename=dataset["filename"],
            rows=len(df),
            columns=len(df.columns),
            column_types=dataset["column_types"],
            memory_usage=f"{df.memory_usage(deep=True).sum() / 1024**2:.2f} MB",
            uploaded_at=dataset["uploaded_at"]
        )
    
    def get_dataframe(self, file_id: str) -> pd.DataFrame:
        """Get the dataframe for a file_id"""
        if file_id not in self.datasets:
            raise ValueError("Dataset not found")
        return self.datasets[file_id]["dataframe"]
    
    def list_datasets(self) -> List[Dict[str, Any]]:
        """List all datasets"""
        return [
            {
                "file_id": fid,
                "filename": data["filename"],
                "rows": len(data["dataframe"]),
                "columns": len(data["dataframe"].columns),
                "uploaded_at": data["uploaded_at"].isoformat()
            }
            for fid, data in self.datasets.items()
        ]
    
    def delete_dataset(self, file_id: str):
        """Delete a dataset"""
        if file_id in self.datasets:
            del self.datasets[file_id]

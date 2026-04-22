from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.data_service import DataService
from app.schemas.data import DataPreview, DataInfo

router = APIRouter()

data_service = DataService()

@router.post("/upload")
async def upload_data(file: UploadFile = File(...)):
    """Upload a dataset (CSV, Excel, JSON)"""
    try:
        file_id = await data_service.load_file(file)
        return {"file_id": file_id, "filename": file.filename}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/preview/{file_id}")
async def get_preview(file_id: str, limit: int = 100):
    """Get data preview"""
    try:
        preview = data_service.get_preview(file_id, limit)
        return preview
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/info/{file_id}")
async def get_data_info(file_id: str):
    """Get dataset information"""
    try:
        info = data_service.get_data_info(file_id)
        return info
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/list")
async def list_datasets():
    """List all uploaded datasets"""
    return data_service.list_datasets()

@router.delete("/{file_id}")
async def delete_dataset(file_id: str):
    """Delete a dataset"""
    try:
        data_service.delete_dataset(file_id)
        return {"message": "Dataset deleted"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import data, analysis, visualization, chat
from app.core.config import settings

app = FastAPI(
    title="DataViz Studio API",
    description="AI-Powered Data Visualization Platform",
    version="0.1.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(data.router, prefix="/api/data", tags=["Data"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Analysis"])
app.include_router(visualization.router, prefix="/api/visualization", tags=["Visualization"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])

@app.get("/")
async def root():
    return {"message": "DataViz Studio API", "version": "0.1.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

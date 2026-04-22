from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "DataViz Studio"
    VERSION: str = "0.1.0"
    API_PREFIX: str = "/api"
    MAX_FILE_SIZE: int = 50 * 1024 * 1024  # 50MB
    ALLOWED_EXTENSIONS: list = ["csv", "xlsx", "xls", "json"]

settings = Settings()

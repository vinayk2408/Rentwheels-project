import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "RentWheels: Vehicle Rental & Fleet Management System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "rentwheels-super-secure-production-jwt-secret-key-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Database config: defaults to SQLite for immediate local zero-dependency run,
    # and seamlessly uses PostgreSQL in Docker or when DATABASE_URL is provided.
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./rentwheels.db"
    )
    
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "*"
    ]
    
    # Financial fee structure
    PLATFORM_SERVICE_FEE: float = 20.00
    TAX_RATE: float = 0.10  # 10%
    INSURANCE_RATE_PER_DAY: float = 25.00
    ROADSIDE_ASSISTANCE_PER_DAY: float = 10.00

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()

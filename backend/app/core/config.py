from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://orchestrator:orchestrator@postgres:5432/orchestrator"
    REDIS_URL: str = "redis://redis:6379/0"
    SECRET_KEY: str = "your-secret-key-change-in-production-please"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    
    TERRAFORM_DIR: str = "/app/terraform"
    ANSIBLE_DIR: str = "/app/ansible"
    
    class Config:
        env_file = ".env"

settings = Settings()

from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    database_url: str = "postgresql://ticketuser:ticketpass@localhost:5432/project_alpha"
    cors_origins: List[str] = ["http://localhost:5173"]
    debug: bool = True

    class Config:
        env_file = ".env"


settings = Settings()

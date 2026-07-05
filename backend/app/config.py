import os
from pydantic_settings import BaseSettings

# Load dotenv if available
load_dotenv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env')
if os.path.exists(load_dotenv_path):
    from dotenv import load_dotenv
    load_dotenv(load_dotenv_path)

class Settings(BaseSettings):
    PROJECT_NAME: str = "InterviewIQ AI API"
    MONGODB_URI: str = os.getenv("MONGODB_URI", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "9f42df08e92211910cfcaec87d4615a1a15a0cbb0c5d7cc85eb17036d0b6ee7b")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    PORT: int = 5000
    HOST: str = "0.0.0.0"

settings = Settings()

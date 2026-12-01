from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(BASE_DIR / ".env"), extra="ignore")

    APP_NAME: str = "LiveBid"
    CORS_ORIGINS: str = "http://localhost:5173"
    UPLOAD_DIR: str = "uploads"


settings = Settings()
DEBUG = True


def cors_list():
    return [item.strip() for item in settings.CORS_ORIGINS.split(",") if item.strip()]


def upload_dir():
    path = Path(settings.UPLOAD_DIR)
    if not path.is_absolute():
        path = BASE_DIR / path
    return path

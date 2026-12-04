from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "JM INTERIOR API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Firebase
    FIREBASE_SERVICE_ACCOUNT_PATH: str = ""
    FIREBASE_SERVICE_ACCOUNT_JSON: str = ""
    FIREBASE_PROJECT_ID: str = ""
    FIREBASE_STORAGE_BUCKET: str = ""

    # Authorized Admin Phone Numbers (E.164 format, comma-separated)
    ADMIN_PHONE_NUMBERS: str = "+917358549554,+919342004411,+918610645452"

    # SMTP / Email
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    SMTP_FROM_NAME: str = "JM INTERIOR"
    CONTACT_RECEIVER_EMAIL: str = ""

    # Rate limits
    RATE_LIMIT_DEFAULT: str = "100/minute"
    RATE_LIMIT_SENSITIVE: str = "15/minute"

    @property
    def allowed_origins_list(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def admin_phones_list(self) -> List[str]:
        return [p.strip() for p in self.ADMIN_PHONE_NUMBERS.split(",") if p.strip()]

    @property
    def is_smtp_configured(self) -> bool:
        return bool(self.SMTP_USERNAME and self.SMTP_PASSWORD and (self.CONTACT_RECEIVER_EMAIL or self.SMTP_FROM_EMAIL))


@lru_cache
def get_settings() -> Settings:
    return Settings()

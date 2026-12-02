"""Application configuration and environment settings."""

from typing import List, Optional
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # General
    APP_NAME: str = "AI COURTROOM"
    APP_ENV: str = "development"
    DEV_MODE: bool = True
    ALLOW_SHARED_TEST_PROVIDER: bool = False
    SECRET_KEY: str = "courtroom-insecure-dev-secret-key-change-in-prod"
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "https://ai-courtroom-nine.vercel.app",
    ]

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./courtroom.db"

    # Input constraints
    MAX_GRIEVANCE_LENGTH: int = 5000
    MAX_EVIDENCE_LENGTH: int = 25000
    REQUEST_TIMEOUT_SECONDS: float = 45.0

    # Agent 01: Plaintiff Advocate
    PLAINTIFF_PROVIDER: str = "mock"  # openai, anthropic, gemini, compatible, mock
    PLAINTIFF_MODEL: str = "gpt-4o"
    PLAINTIFF_API_KEY: str = ""
    PLAINTIFF_BASE_URL: Optional[str] = None

    # Agent 02: Defendant Advocate
    DEFENDANT_PROVIDER: str = "mock"  # openai, anthropic, gemini, compatible, mock
    DEFENDANT_MODEL: str = "claude-3-5-sonnet-20241022"
    DEFENDANT_API_KEY: str = ""
    DEFENDANT_BASE_URL: Optional[str] = None

    # Agent 03: Presiding Judge
    JUDGE_PROVIDER: str = "mock"  # openai, anthropic, gemini, compatible, mock
    JUDGE_MODEL: str = "gemini-1.5-pro"
    JUDGE_API_KEY: str = ""
    JUDGE_BASE_URL: Optional[str] = None

    @property
    def has_duplicate_models(self) -> bool:
        """Check if all three models are accidentally configured as identical."""
        return (
            self.PLAINTIFF_MODEL == self.DEFENDANT_MODEL == self.JUDGE_MODEL
            and self.PLAINTIFF_PROVIDER == self.DEFENDANT_PROVIDER == self.JUDGE_PROVIDER
        )

    def get_public_system_status(self) -> dict:
        """Return safe provider and model status without exposing secrets."""
        warning = None
        if self.has_duplicate_models and not self.ALLOW_SHARED_TEST_PROVIDER:
            warning = (
                "ADMIN WARNING: All three agents are configured with the identical model and provider. "
                "Production multi-agent separation requires distinct models or explicitly enabled test provider mode."
            )

        return {
            "environment": self.APP_ENV,
            "dev_mode": self.DEV_MODE,
            "duplicate_model_warning": warning,
            "agents": [
                {
                    "role": "plaintiff_advocate",
                    "title": "The Plaintiff's Counsel",
                    "theme": "crimson",
                    "provider": self.PLAINTIFF_PROVIDER,
                    "model": self.PLAINTIFF_MODEL,
                    "configured": bool(self.PLAINTIFF_API_KEY) or self.PLAINTIFF_PROVIDER == "mock",
                    "base_url": self.PLAINTIFF_BASE_URL,
                },
                {
                    "role": "defendant_advocate",
                    "title": "The Defendant's Counsel",
                    "theme": "muted_blue",
                    "provider": self.DEFENDANT_PROVIDER,
                    "model": self.DEFENDANT_MODEL,
                    "configured": bool(self.DEFENDANT_API_KEY) or self.DEFENDANT_PROVIDER == "mock",
                    "base_url": self.DEFENDANT_BASE_URL,
                },
                {
                    "role": "presiding_judge",
                    "title": "The Presiding Judge",
                    "theme": "brass_gold",
                    "provider": self.JUDGE_PROVIDER,
                    "model": self.JUDGE_MODEL,
                    "configured": bool(self.JUDGE_API_KEY) or self.JUDGE_PROVIDER == "mock",
                    "base_url": self.JUDGE_BASE_URL,
                },
            ],
        }


settings = Settings()


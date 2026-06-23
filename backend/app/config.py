from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./chatafrica.db"
    SECRET_KEY: str = "change-this-to-a-random-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    INTASEND_API_KEY: str = ""
    INTASEND_SECRET_KEY: str = ""
    INTASEND_BASE_URL: str = "https://api.intasend.com"

    EXCHANGE_RATE_API_KEY: str = ""
    DEFAULT_USD_TO_KES: float = 130.0

    MIN_WITHDRAWAL_USD: float = 40.0
    CHAT_COST_KES: float = 10.0
    CORRECT_ANSWER_REWARD_USD: float = 13.0
    MAX_ATTEMPTS: int = 3

    CORS_ORIGINS: str = "http://localhost:5173,https://chat-earn-254.vercel.app"

    class Config:
        env_file = ".env"


settings = Settings()

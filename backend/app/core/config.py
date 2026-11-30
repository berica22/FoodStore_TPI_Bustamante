from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./foodstore.db"
    SECRET_KEY: str = "CAMBIAR-POR-UNA-CLAVE-ALEATORIA-DE-AL-MENOS-32-CARACTERES"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    COOKIE_SECURE: bool = False
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()

import os
from pathlib import Path
from dotenv import load_dotenv

# Base Directory
BASE_DIR = Path(__file__).resolve().parent

# Load environment variables
load_dotenv(BASE_DIR / ".env")

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "smartscan_ai_super_secret_jwt_2026_key")
    
    # Upload Settings
    UPLOAD_FOLDER = BASE_DIR / "uploads"
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif"}
    
    # Gemini AI
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    # MySQL Database Config (accepts both DB_* and MYSQL_* keys)
    DB_HOST = os.getenv("MYSQL_HOST", os.getenv("DB_HOST", "localhost"))
    DB_PORT = int(os.getenv("MYSQL_PORT", os.getenv("DB_PORT", 3306)))
    DB_USER = os.getenv("MYSQL_USER", os.getenv("DB_USER", "root"))
    DB_PASSWORD = os.getenv("MYSQL_PASSWORD", os.getenv("DB_PASSWORD", ""))
    DB_NAME = os.getenv("MYSQL_DB", os.getenv("DB_NAME", "smartscan_db"))
    
    # SQLite Fallback Path (if MySQL is unavailable)
    SQLITE_PATH = BASE_DIR / "smartscan.db"

# Ensure upload directory exists
os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)

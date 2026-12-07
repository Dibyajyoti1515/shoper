# config/session_config.py
import os
from google.adk.sessions import DatabaseSessionService

db_url = os.getenv("SESSION_DB_URL", "sqlite+aiosqlite:///my_agent_data.db")
session_service = DatabaseSessionService(db_url=db_url)

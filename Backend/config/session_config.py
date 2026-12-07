# config/session_config.py
from google.adk.sessions import DatabaseSessionService

db_url = "sqlite+aiosqlite:///my_agent_data.db"
session_service = DatabaseSessionService(db_url=db_url)
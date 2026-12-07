from google.adk.sessions.database_session_service import DatabaseSessionService
from sqlalchemy.ext.asyncio import create_async_engine
from pathlib import Path

DB_PATH = "sqlite+aiosqlite:///my_agent_data.db"

# ✅ DELETE stale DB on container startup
db_file = Path("my_agent_data.db")
if db_file.exists():
    db_file.unlink()

session_service = DatabaseSessionService(db_url=DB_PATH)

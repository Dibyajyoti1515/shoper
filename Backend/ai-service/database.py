import logging
import os

from motor.motor_asyncio import AsyncIOMotorClient

logger = logging.getLogger(__name__)
client = AsyncIOMotorClient(os.environ.get("MONGO_URL", "mongodb://mongo:27017"))
db = client["shop_db"]


async def test_connection():
    await client.admin.command("ping")
    logger.info("MongoDB connection ready")

from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = "mongodb+srv://dibyajyotiparida940:lgCCwaEF9upjaR6D@transcriptdata.5mohw97.mongodb.net/?retryWrites=true&w=majority"

client = AsyncIOMotorClient(MONGO_URL)
db = client["shop_db"]


async def test_connection():
    try:
        await client.admin.command("ping")
        print("Database connected")
    except Exception as e:
        print("Database connection failed:", e)

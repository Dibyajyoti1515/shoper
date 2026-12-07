import asyncio
from bson import ObjectId
from database import db

async def delete_chart():
    result = await db.charts.delete_one({
        "_id": ObjectId("692a9174db2da5dae3b2a0c2")
    })

    print("Deleted count:", result.deleted_count)

asyncio.run(delete_chart())

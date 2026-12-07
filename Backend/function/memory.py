from models.message_model import message_collection
from models.chart_model import chart_collection
from bson import ObjectId

async def update_memory(chart_id: str):
    messages = await message_collection.find({"chart_id": chart_id}).to_list(None)

    if not messages:
        return ""

    memory_text = " | ".join([m["message"] for m in messages[-5:]])

    summary = f"Conversation Memory: {memory_text[:300]}..."  # trim long text

    await chart_collection.update_one(
        {"_id": ObjectId(chart_id)},
        {"$set": {"memory": summary}}
    )

    return summary

from fastapi import APIRouter
from models.chart_model import chart_collection
from models.message_model import message_collection
from schema.chart_schema import ChartDataCreate
from datetime import datetime
from bson import ObjectId

from function.intake import generate_responce

router = APIRouter(prefix="/chat", tags=["Chat"])

CATEGORIES = {
    "refund","damaged_product","delay","pricing","replacement",
    "warranty","wrong_item","missing_item","cancellation",
    "technical_issue","payment_issue","general_query","other"
}


def clean_mongo(doc):
    if isinstance(doc, dict):
        return {k: (str(v) if isinstance(v, ObjectId) else clean_mongo(v)) for k, v in doc.items()}
    if isinstance(doc, list):
        return [clean_mongo(i) for i in doc]
    return doc


@router.post("/entry")
async def chat_entry(chart: ChartDataCreate):
    now = datetime.utcnow()

    # ============================
    # ✅ RUN PARALLEL SUPPORT AGENT
    # ============================

    agent_result = await generate_responce(
        chart_id=chart.user_id,
        user_query=chart.query
    )

    if not agent_result:
        return {"error": "Agent processing failed"}

    chart_name = agent_result["chart_name"]
    category = agent_result["chart_category"]
    ai_reply = agent_result["initial_response"]

    if category not in CATEGORIES:
        category = "other"

    # ============================
    # ✅ CREATE CHART
    # ============================

    chart_doc = {
        "user_id": chart.user_id,
        "chart_name": chart_name,
        "chart_summary": "",
        "history": [],
        "last_updated": now,
    }

    result = await chart_collection.insert_one(chart_doc)
    chart_id = str(result.inserted_id)

    # ============================
    # ✅ STORE USER MESSAGE
    # ============================

    user_msg_data = {
        "chart_id": chart_id,
        "role": "user",
        "message": chart.query,
        "category": category,
        "case_id": None,
        "order_id": None,
        "timestamp": now
    }

    user_insert = await message_collection.insert_one(user_msg_data)
    user_msg = await message_collection.find_one({"_id": user_insert.inserted_id})
    user_msg = clean_mongo(user_msg)

    # ============================
    # ✅ STORE AGENT MESSAGE
    # ============================

    ai_msg_data = {
        "chart_id": chart_id,
        "role": "agent",
        "message": ai_reply,
        "category": category,
        "case_id": None,
        "order_id": None,
        "timestamp": datetime.utcnow()
    }

    ai_insert = await message_collection.insert_one(ai_msg_data)
    ai_msg = await message_collection.find_one({"_id": ai_insert.inserted_id})
    ai_msg = clean_mongo(ai_msg)

    # ============================
    # ✅ UPDATE CHART HISTORY
    # ============================

    await chart_collection.update_one(
        {"_id": ObjectId(chart_id)},
        {
            "$push": {"history": {"$each": [user_msg, ai_msg]}},
            "$set": {"last_updated": datetime.utcnow()}
        }
    )

    final_chart = await chart_collection.find_one({"_id": ObjectId(chart_id)})
    final_chart = clean_mongo(final_chart)

    # ============================
    # ✅ FINAL RESPONSE
    # ============================

    return {
        "data": final_chart,
        "agent_reply": ai_reply,
        "chart_category": category,
        "chart_name": chart_name
    }

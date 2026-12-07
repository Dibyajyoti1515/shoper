from fastapi import APIRouter, HTTPException
from bson import ObjectId
from datetime import datetime

from models.message_model import message_collection
from models.chart_model import chart_collection
from models.order_model import order_collection
from models.product_model import product_collection
from models.user_model import user_collection
from schema.message_schema import MessageCreate, Message

from function.message_handler import message_handler   # ✅ use ADK system

router = APIRouter(prefix="/messages", tags=["Messages"])

def message_helper(m) -> dict:
    return {
        "id": str(m["_id"]),
        "chart_id": str(m.get("chart_id", "")),
        "role": str(m.get("role", "agent")),
        "message": str(m.get("message") or ""),   # ✅ ALWAYS STRING
        "category": m.get("category"),
        "case_id": m.get("case_id"),
        "order_id": m.get("order_id"),
        "timestamp": m.get("timestamp")
    }

@router.post("/", response_model=list[Message])
async def save_message(payload: MessageCreate):

    chart_id = payload.chart_id

    # ------------------------------------------------------------
    # 1. Fetch CHART
    # ------------------------------------------------------------
    chart = await chart_collection.find_one({"_id": ObjectId(chart_id)})
    if not chart:
        raise HTTPException(404, "Chart not found")

    user_id = chart.get("user_id")
    if not user_id:
        raise HTTPException(400, "Chart has no associated user")

    # ------------------------------------------------------------
    # 2. Fetch USER → detect ROLE
    # ------------------------------------------------------------
    user = await user_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(404, "User not found")

    role = user.get("role", "user").lower()

    # ------------------------------------------------------------
    # 3. SAVE USER MESSAGE
    # ------------------------------------------------------------
    user_doc = {
        "chart_id": chart_id,
        "user_id": user_id,
        "role": role,
        "message": payload.message,
        "category": payload.category,
        "case_id": payload.case_id,
        "order_id": payload.order_id,
        "timestamp": datetime.utcnow(),
    }

    await message_collection.insert_one(user_doc)

    # ------------------------------------------------------------
    # 4. FETCH LAST 10 MESSAGES → SUMMARY
    # ------------------------------------------------------------
    msgs = []
    async for m in (
        message_collection
        .find({"chart_id": chart_id})
        .sort("timestamp", -1)
        .limit(10)
    ):
        msgs.append(f"{m['role'].capitalize()}: {m['message']}")

    msgs.reverse()

    from function.run_summarizer import summarize_chat
    summary = await summarize_chat("\n".join(msgs))

    # ------------------------------------------------------------
    # 5. Update chart summary
    # ------------------------------------------------------------
    await chart_collection.update_one(
        {"_id": ObjectId(chart_id)},
        {
            "$set": {
                "chart_summary": summary,
                "last_updated": datetime.utcnow()
            }
        }
    )

    # ------------------------------------------------------------
    # 6. PROMPT BUILDING
    # ------------------------------------------------------------
    prompt = f"""
Conversation summary:
{summary}

User question:
{payload.message}
""".strip()

    # ------------------------------------------------------------
    # 7️⃣ ROUTING LOGIC
    # ------------------------------------------------------------

    # ADMIN → Business Manager Agent
    if role == "admin":
        from function.business_data_fetcher import fetch_business_data
        from function.run_business_manager import run_business_manager

        business_data = await fetch_business_data(order_collection, product_collection)
        print(business_data)

        business_prompt = f"""
ADMIN QUESTION:
{payload.message}

CURRENT BUSINESS DATA:
{business_data}

{summary}
"""

        agent_reply = await run_business_manager(business_prompt)

    # USER → Normal Support Agent
    else:
        agent_reply = await message_handler(
            chart_id=chart_id,
            user_query=prompt
        )

    # ------------------------------------------------------------
    # 8. SAVE AGENT MESSAGE
    # ------------------------------------------------------------

    agent_doc = {
        "chart_id": chart_id,
        "role": "agent",
        "message": agent_reply,
        "timestamp": datetime.utcnow()
    }

    await message_collection.insert_one(agent_doc)

    # ------------------------------------------------------------
    # 9. RETURN FULL CHAT HISTORY
    # ------------------------------------------------------------

    messages = []
    async for m in message_collection.find({"chart_id": chart_id}).sort("timestamp", 1):
        messages.append(message_helper(m))

    return messages

@router.get("/{chart_id}", response_model=list[Message])
async def get_chart_messages(chart_id: str):

    chart = await chart_collection.find_one({"_id": ObjectId(chart_id)})
    if not chart:
        raise HTTPException(404, "Chart not found")

    msgs = []
    async for m in message_collection.find({"chart_id": chart_id}).sort("timestamp", 1):
        msgs.append(message_helper(m))

    return msgs

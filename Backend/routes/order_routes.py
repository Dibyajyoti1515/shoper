from fastapi import APIRouter, HTTPException
from models.order_model import order_collection
from schema.order_schema import OrderCreate, Order
from bson import ObjectId
from datetime import datetime, timedelta
import random

router = APIRouter(prefix="/orders", tags=["Orders"])


# Generate random delivery time between 10–20 minutes
def generate_delivery_time():
    minutes = random.randint(10, 20)
    delivery_time = datetime.utcnow() + timedelta(minutes=minutes)
    return delivery_time


# Convert MongoDB document → dict for API output
def order_helper(o) -> dict:
    return {
        "id": str(o["_id"]),
        "user_id": o["user_id"],
        "product_ids": o["product_ids"],
        "total_amount": o["total_amount"],
        "order_time": o["order_time"],
        "delivery_user_id": o.get("delivery_user_id"),

        "delivery_status": o["delivery_status"],
        "is_delivered": o["is_delivered"],
        "delivered_at": o.get("delivered_at"),
        "delivery_time": o.get("delivery_time"),
    }


@router.post("/", response_model=Order)
async def create_order(order: OrderCreate):

    now = datetime.utcnow()

    # Auto-generate delivery time (10–20 minutes later)
    delivery_time = generate_delivery_time()

    order_data = {
        "user_id": order.user_id,
        "product_ids": order.product_ids,
        "total_amount": order.total_amount,
        "order_time": now,
        "delivery_user_id": order.delivery_user_id,

        "delivery_status": "pending",
        "is_delivered": False,
        "delivered_at": None,

        "delivery_time": delivery_time,
    }

    new_order = await order_collection.insert_one(order_data)
    created = await order_collection.find_one({"_id": new_order.inserted_id})

    return order_helper(created)

@router.get("/chart-data")
async def get_chart_data():
    end = datetime.utcnow()
    start = end - timedelta(days=6)

    # Fetch orders in last 7 days
    cursor = order_collection.find({
        "order_time": {
            "$gte": start,
            "$lte": end
        }
    })

    orders = await cursor.to_list(length=1000)

    # Prepare day-wise aggregation
    day_map = {i: 0 for i in range(7)}  # index 0–6 (Mon–Sun)

    for order in orders:
        day_index = order["order_time"].weekday()  # Monday = 0
        day_map[day_index] += float(order["total_amount"])

    # Convert index → day names
    weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    labels = weekdays
    data = [day_map[i] for i in range(7)]

    return {
        "labels": labels,
        "data": data,
        "label": "Total Sales (Last 7 Days)"
    }


@router.get("/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = await order_collection.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(404, "Order not found")
    return order_helper(order)

@router.get("/user/{user_id}")
async def get_user_orders(user_id: str):
    cursor = order_collection.find({"user_id": user_id})
    orders = await cursor.to_list(length=1000)

    return [order_helper(o) for o in orders]

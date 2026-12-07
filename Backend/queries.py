from bson import ObjectId
from models.product_model import product_collection
from models.order_model import order_collection

# -------------------------------
# MongoDB Query Helpers
# -------------------------------

async def get_order_by_id(order_id: str):
    try:
        return await order_collection.find_one({
            "_id": ObjectId(order_id)
        })
    except Exception as e:
        print("❌ MongoDB Order lookup failed:", e)
        return None


async def get_product_by_id(product_id: str):
    try:
        return await product_collection.find_one({
            "_id": ObjectId(product_id)
        })
    except Exception as e:
        print("❌ MongoDB Product lookup failed:", e)
        return None


async def get_products_by_ids(product_ids: list[str]):
    try:
        ids = [ObjectId(pid) for pid in product_ids]
        cursor = product_collection.find({"_id": {"$in": ids}})
        return await cursor.to_list(length=100)
    except Exception as e:
        print("❌ MongoDB Multi-product lookup failed:", e)
        return []

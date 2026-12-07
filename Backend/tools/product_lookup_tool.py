from typing import Dict, Any, List
from bson import ObjectId

from google.adk.tools import Tool
from models.product_model import product_collection


# ----------------------------------------------------
# INTERNAL FUNCTION (core logic)
# ----------------------------------------------------
async def _lookup_products(product_ids: List[str]) -> Dict[str, Any]:
    """
    Retrieves product details from MongoDB using product IDs.
    """

    products = []

    for pid in product_ids:
        try:
            product = await product_collection.find_one(
                {"_id": ObjectId(pid)}
            )

            if product:
                products.append({
                    "product_id": str(product["_id"]),
                    "name": product.get("name"),
                    "price": product.get("price"),
                    "category": product.get("category"),
                    "stock": product.get("stock"),
                    "brand": product.get("brand"),
                })

        except Exception as e:
            print("Product lookup skip:", pid, e)
            continue

    return {
        "count": len(products),
        "products": products
    }


# ----------------------------------------------------
# ✅ ADK TOOL REGISTRATION (THIS IS THE KEY FIX)
# ----------------------------------------------------
lookup_products = Tool.from_function(
    name="lookup_products",
    description="Fetch product details from MongoDB using a list of product IDs.",
    fn=_lookup_products,
)

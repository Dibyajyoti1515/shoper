import logging
from typing import Dict, Any, List
from google.adk.tools import Tool
from clients.service_client import get_product_by_id

logger = logging.getLogger(__name__)


# ----------------------------------------------------
# INTERNAL FUNCTION (core logic)
# ----------------------------------------------------
async def _lookup_products(product_ids: List[str]) -> Dict[str, Any]:
    """
    Retrieves product details from core-service using product IDs.
    """

    products = []

    for pid in product_ids:
        try:
            product = await get_product_by_id(pid)

            if product:
                products.append({
                    "product_id": str(product["_id"]),
                    "name": product.get("name"),
                    "price": product.get("price"),
                    "category": product.get("category"),
                    "stock": product.get("stock"),
                    "brand": product.get("brand"),
                })

        except Exception:
            logger.warning("Skipping unavailable product during lookup", extra={"product_id": pid})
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

from typing import Dict, Any
import asyncio
from google.adk.tools.function_tool import FunctionTool
from models.product_model import product_collection


# --------------------------------------------------
# MCP Tool: get_all_products
# --------------------------------------------------

async def mcp_get_all_products() -> Dict[str, Any]:
    """
    Tool function to return all products from the database
    """

    products = []

    async for product in product_collection.find({}):

        products.append({
            "product_id": str(product["_id"]),
            "name": product.get("name"),
            "price": product.get("price"),
            "category": product.get("category"),
            "stock": product.get("stock"),
            "brand": product.get("brand"),
        })

    return {
        "count": len(products),
        "products": products
    }


# --------------------------------------------------
# Register as ADK Tool
# --------------------------------------------------

get_all_products = FunctionTool(func=mcp_get_all_products)

print("✅ MongoDB MCP tool: get_all_products created")


# --------------------------------------------------
# Manual Test / Debug Runner
# --------------------------------------------------

if __name__ == "__main__":

    async def test():
        result = await mcp_get_all_products()

        print("\n========== ALL PRODUCTS ==========")
        print("TOTAL:", result["count"])

        for p in result["products"]:
            print(p)

        print("==================================\n")

    asyncio.run(test())

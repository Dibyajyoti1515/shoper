from typing import Dict, Any
from google.adk.tools.function_tool import FunctionTool
from clients.service_client import get_all_products as fetch_all_products


# --------------------------------------------------
# MCP Tool: get_all_products
# --------------------------------------------------

async def mcp_get_all_products() -> Dict[str, Any]:
    """
    Tool function to return all products from core-service
    """

    products = [{
        "product_id": product.get("id"),
        "name": product.get("name"),
        "price": product.get("price"),
        "category": product.get("category"),
        "stock": product.get("stock"),
        "brand": product.get("brand"),
    } for product in await fetch_all_products()]

    return {
        "count": len(products),
        "products": products
    }


# --------------------------------------------------
# Register as ADK Tool
# --------------------------------------------------

get_all_products = FunctionTool(func=mcp_get_all_products)


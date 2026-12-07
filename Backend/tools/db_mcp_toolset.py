from google.adk.tools.function_tool import FunctionTool
from queries import get_order_by_id, get_product_by_id
from utils.mongo_serializer import mongo_to_json


# --------------------------------------------------
# MCP Tool: get_order_by_id
# --------------------------------------------------

async def mcp_get_order_by_id(order_id: str):

    result = await get_order_by_id(order_id)

    if not result:
        return None

    return mongo_to_json(result)


# --------------------------------------------------
# MCP Tool: get_product_by_id
# --------------------------------------------------

async def mcp_get_product_by_id(product_id: str):

    result = await get_product_by_id(product_id)

    if not result:
        return None

    return mongo_to_json(result)


# --------------------------------------------------
# Register as FunctionTools
# --------------------------------------------------

get_order_by_id_tool = FunctionTool(func=mcp_get_order_by_id)
get_product_by_id_tool = FunctionTool(func=mcp_get_product_by_id)

print("✅ MongoDB MCP tools created")

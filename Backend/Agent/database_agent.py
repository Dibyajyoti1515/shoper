from google.adk.agents import LlmAgent
from google.adk.models.google_llm import Gemini
from dotenv import load_dotenv

from tools.db_mcp_toolset import (
    get_order_by_id_tool,
    get_product_by_id_tool,
)

load_dotenv()

database_agent = LlmAgent(
    name="database_agent",
    model=Gemini(model="gemini-2.5-flash-lite"),

    # MCP tools
    tools=[
        get_order_by_id_tool,
        get_product_by_id_tool,
    ],

    instruction="""
You are a Database Retrieval Agent.

TASK:
1. Detect the order_id from the user query.
2. Call get_order_by_id(order_id).
3. From the order, collect ALL product_ids.
4. For EACH product_id, call get_product_by_id(product_id).

FINAL OUTPUT:
After all tool calls are finished, you MUST write the result as plain-text JSON.

FORMAT STRICTLY:
{
  "found": true,
  "order": { ... },
  "product": [ ... ]
}

IMPORTANT RULES:
- Do NOT use markdown (no ```).
- Do NOT explain anything.
- Output raw JSON only.
- Never return empty text.
""",

    output_key="database_result",
)

print("✅ Database agent created")

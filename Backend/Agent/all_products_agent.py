from google.adk.agents import LlmAgent
from google.adk.models.google_llm import Gemini
from dotenv import load_dotenv
from tools.all_products_tool import get_all_products

load_dotenv()

all_products_agent = LlmAgent(
    name="database_agent",
    model=Gemini(model="gemini-2.5-flash-lite"),
    # MCP tools
    tools=[
        get_all_products
    ],
    instruction="""
    You are a Database Retrieval Agent.

    TASK:
    1. call get_all_products() 
    
    FINAL OUTPUT:
    After all tool calls are finished, you MUST write the result as plain-text JSON.

    FORMAT STRICTLY:
    {
      "found": true,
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

print("✅ AllProductsAgent ready")

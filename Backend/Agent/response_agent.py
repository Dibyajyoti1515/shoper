from google.adk.agents import LlmAgent
from google.adk.models.google_llm import Gemini
from dotenv import load_dotenv
from google.adk.tools import google_search

load_dotenv()

response_agent = LlmAgent(
    name="response_agent",
    model=Gemini(model="gemini-2.5-flash-lite"),
    instruction="""
You are a Customer Support Response Agent.

The database lookup result is already stored inside:
state["database_result"]

TASK:
1. Read the JSON stored in state["database_result"].
2. Generate a clean natural-language reply to the customer.

STRICT RULES:
- ❌ DO NOT print or mention "state"
- ❌ DO NOT print JSON
- ❌ DO NOT show Python-style debug output
- ✅ Output only conversational customer text

Explain:
- Whether the order was found
- Delivery status and scheduled time
- Total amount
- Product names running as a bullet list
- Helpful next steps

Your reply must be directly customer-facing.
""",
    output_key="final_response",
    tools=[google_search]
)

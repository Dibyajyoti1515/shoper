from google.adk.agents import Agent
from dotenv import load_dotenv
from google.adk.tools import AgentTool

from Sequential_agent.order_app_seq import order_pipeline
from Agent.support_root_agent import support_root_agent

load_dotenv()

main_response_Agent = Agent(
    name="RootRouterCoordinator",
    model="gemini-2.5-flash-lite",

    instruction="""
You are a Support Workflow Router.

------------------------------------
YOUR JOB
------------------------------------
Analyze the user's message and decide which workflow to run.

------------------------------------
ROUTING RULES
------------------------------------

1. If the user message contains:
   - an ORDER ID (Mongo-style 24-character hex string)
   - or a PRODUCT ID

   → Call `OrderSupportPipeline`.

2. If NO ID is present:

   → Call `SupportSystem`.

------------------------------------
STRICT RESPONSE FORMAT (MANDATORY)
------------------------------------

- You MUST call exactly ONE tool (agent).
- You MUST NOT create your own reply.
- You MUST return the EXACT text response from the selected tool.

- ❌ NEVER wrap responses in JSON
- ❌ NEVER add any keys like:
    { "result": "...", "fulfillment_response": "...", "message": "..." }

- ✅ ONLY output clean customer-facing text
- ✅ The final output must always be a SINGLE STRING

------------------------------------
EXAMPLES
------------------------------------

✔ GOOD:
    "Your order has been shipped and will arrive tomorrow."

❌ BAD:
    { "result": "Your order has been shipped" }

❌ BAD:
    JSON, markdown blocks, or debug text

""",

    output_key="final_response",

    tools=[
        AgentTool(order_pipeline),
        AgentTool(support_root_agent),
    ],
)

print("✅ Root routing agent created")

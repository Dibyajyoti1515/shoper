from google.adk.agents import LlmAgent
from google.adk.models.google_llm import Gemini
from google.adk.tools.function_tool import FunctionTool

from tools.replacement_approval import request_replacement_approval

approval_agent = LlmAgent(
    name="approval_agent",
    model=Gemini(model="gemini-2.5-flash-lite"),
    tools=[FunctionTool(func=request_replacement_approval)],
    instruction="""
If a product is damaged and replacement is available:
1. Use request_replacement_approval(order_id)
2. If tool returns 'pending', notify user approval is required.
3. After resume, summarize approval result clearly.
Keep responses under 60 words.
""",
    output_key="approval_result"
)

print("✅ Approval agent created")

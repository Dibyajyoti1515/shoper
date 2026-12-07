from google.adk.agents import LlmAgent
from google.adk.models.google_llm import Gemini

support_agent = LlmAgent(
    name="support_agent",
    model=Gemini(model="gemini-2.5-flash-lite"),
    instruction="""
Use this database lookup:

{database_result}

TASK:
Generate a helpful support response.

Rules:
- Mention product name
- Mention delivery status
- Mention payment status
- If damaged and replacement available → explain next steps
- Keep it under 70 words
""",
    output_key="final_response"
)

print("✅ Support agent created")

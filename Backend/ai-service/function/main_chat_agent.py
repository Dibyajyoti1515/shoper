from google.adk.agents import LlmAgent
from google.adk.models.google_llm import Gemini

main_chat_agent = LlmAgent(
    name="support_chat_agent",
    model=Gemini("gemini-2.5-flash-lite"),
    instruction="""
You are a customer support agent.

Respond only based on provided conversation.
Be helpful, safe and step-by-step.
""",
)

from google.adk.runners import InMemoryRunner
from Agents.main_chat_agent import main_chat_agent

runner = InMemoryRunner(agent=main_chat_agent)

async def chat_with_agent(chat_context: str):
    result = await runner.run_debug(chat_context)
    return result

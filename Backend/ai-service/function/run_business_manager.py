from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from Agent.business_manager_agent import business_manager_agent

session_service = InMemorySessionService()

runner = Runner(
    agent=business_manager_agent,
    app_name="business_manager",
    session_service=session_service
)

USER_ID="admin"
SESSION_ID="business_dashboard"


async def run_business_manager(prompt: str) -> str:
    content = types.Content(
        role="user",
        parts=[types.Part(text=prompt)]
    )

    try:
        await session_service.create_session(
            app_name="business_manager",
            user_id=USER_ID,
            session_id=SESSION_ID
        )
    except:
        pass

    response_text=""

    async for event in runner.run_async(
        user_id=USER_ID,
        session_id=SESSION_ID,
        new_message=content
    ):
        if not event.content:
            continue

        for part in event.content.parts:
            if part.text:
                response_text = part.text

    return response_text or "No analytics response generated."

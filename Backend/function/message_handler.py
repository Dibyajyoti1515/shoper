import uuid
from google.adk.apps import App
from google.adk.runners import Runner
from google.genai import types

from Agent.main_responce_Agent import main_response_Agent
from chart_db import session_service

USER_ID = "support_user"
APP_NAME = "support_app"

support_app = App(
    name=APP_NAME,
    root_agent=main_response_Agent,
)

runner = Runner(
    app=support_app,
    session_service=session_service,
)


async def run_session(user_query: str) -> str:
    """
    Always creates a fresh ADK session
    (avoids corrupted compaction data permanently)
    """

    session_id = str(uuid.uuid4())

    print(f"\n### Session: {session_id}")
    print("User >", user_query)

    # ✅ ALWAYS CREATE FRESH SESSION
    session = await session_service.create_session(
        app_name=APP_NAME,
        user_id=USER_ID,
        session_id=session_id,
    )

    content = types.Content(
        role="user",
        parts=[types.Part(text=user_query)],
    )

    final_reply = None

    async for event in runner.run_async(
        user_id=USER_ID,
        session_id=session.id,
        new_message=content,
    ):
        if not event.content or not event.content.parts:
            continue

        for part in event.content.parts:
            if hasattr(part, "text") and part.text:
                final_reply = part.text

            elif hasattr(part, "function_response") and part.function_response:
                result = part.function_response.response
                if isinstance(result, dict):
                    final_reply = (
                        result.get("result")
                        or result.get("message")
                        or str(result)
                    )
                else:
                    final_reply = str(result)

    return final_reply or "Could you please repeat your request?"


async def message_handler(chart_id: str, user_query: str) -> str:
    # chart_id no longer used for ADK sessions
    return await run_session(user_query)

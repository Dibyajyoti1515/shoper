from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from Agent.summarizer_agent import summarizer_agent

# -------------------------------------------------------
# SINGLETON SETUP
# -------------------------------------------------------

session_service = InMemorySessionService()

runner = Runner(
    agent=summarizer_agent,
    app_name="chat_summarizer",
    session_service=session_service
)

USER_ID = "system"
SESSION_ID = "summary_session"


# -------------------------------------------------------
# SUMMARIZER FUNCTION
# -------------------------------------------------------

async def summarize_chat(conversation_text: str) -> str:
    """
    Sends conversation text to summarizer agent
    and returns the summary safely.
    """

    content = types.Content(
        role="user",
        parts=[types.Part(text=conversation_text)]
    )

    # ✅ CREATE OR GET SESSION FIRST
    try:
        session = await session_service.create_session(
            app_name="chat_summarizer",
            user_id=USER_ID,
            session_id=SESSION_ID,
        )
    except:
        session = await session_service.get_session(
            app_name="chat_summarizer",
            user_id=USER_ID,
            session_id=SESSION_ID,
        )

    final_summary = ""

    # ✅ STREAM RESPONSE SAFELY
    async for event in runner.run_async(
        user_id=USER_ID,
        session_id=session.id,
        new_message=content
    ):
        if not event.content or not event.content.parts:
            continue

        for part in event.content.parts:

            # Capture model text
            if hasattr(part, "text") and part.text:
                final_summary = part.text

            # Capture tool-based summary, if used
            elif hasattr(part, "function_response") and part.function_response:
                response = part.function_response.response
                if isinstance(response, dict):
                    final_summary = (
                        response.get("summary")
                        or response.get("result")
                        or str(response)
                    )
                else:
                    final_summary = str(response)

    return final_summary.strip()

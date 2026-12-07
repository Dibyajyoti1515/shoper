from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types
import uuid

from function.order_app import order_app

# ---------------------------------
# Global Session / Runner
# ---------------------------------

session_service = InMemorySessionService()

runner = Runner(
    app=order_app,
    session_service=session_service,
)

# ---------------------------------
# Order Lookup Workflow
# ---------------------------------

async def lookup_order(query: str):

    session_id = f"ORD_{uuid.uuid4().hex[:8]}"
    user_id = "support_user"
    app_name = "order_lookup_app"

    print(f"\n🆕 Session created: {session_id}")
    print("User >", query)

    # -------------------------------
    # Create session
    # -------------------------------
    await session_service.create_session(
        app_name=app_name,
        user_id=user_id,
        session_id=session_id
    )

    # -------------------------------
    # Send query to agent
    # -------------------------------
    content = types.Content(
        role="user",
        parts=[types.Part(text=query)]
    )

    # -------------------------------
    # Execute MCP pipeline
    # -------------------------------
    async for _ in runner.run_async(
        user_id=user_id,
        session_id=session_id,
        new_message=content
    ):
        pass  # Just drive execution

    # -------------------------------
    # Retrieve final session state
    # -------------------------------
    session = await session_service.get_session(
        app_name=app_name,
        user_id=user_id,
        session_id=session_id,
    )

    state = session.state or {}

    print("\n📦 SESSION STATE:")
    print(state)

    # -------------------------------
    # Read support agent output
    # -------------------------------
    final_answer = state.get("final_response")

    if not final_answer:
        final_answer = (
            "⚠️ Agent ran successfully, but no final response was found."
        )

    print("\n🤖 FINAL AGENT RESPONSE:")
    print(final_answer)

    return final_answer

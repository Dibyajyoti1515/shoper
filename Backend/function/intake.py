from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from ParallelAgent.chartInliater import support_root_agent

USER_ID = "support_user"
APP_NAME = "support_app"

session_service = InMemorySessionService()

CATEGORIES = {
    "refund", "damaged_product", "delay", "pricing", "replacement",
    "warranty", "wrong_item", "missing_item", "cancellation",
    "technical_issue", "payment_issue", "general_query", "other"
}

async def run_session(
    runner_instance: Runner,
    user_query: str,
    session_name: str = "default",
):
    print(f"\n### Session: {session_name}")

    app_name = runner_instance.app_name

    # Create or get session
    try:
        session = await session_service.create_session(
            app_name=app_name,
            user_id=USER_ID,
            session_id=session_name,
        )
    except:
        session = await session_service.get_session(
            app_name=app_name,
            user_id=USER_ID,
            session_id=session_name,
        )

    print(f"User > {user_query}")

    content = types.Content(
        role="user",
        parts=[types.Part(text=user_query)]
    )

    # Run the agent flow (this updates the *stored* session via append_event)
    async for event in runner_instance.run_async(
        user_id=USER_ID,
        session_id=session.id,
        new_message=content,
    ):
        if event.content and event.content.parts:
            output = event.content.parts[0].text
            if output and output != "None":
                print(output)

    # ⚠️ DO NOT RETURN `session` HERE – it's stale
    # We'll re-fetch it in generate_responce


async def generate_responce(chart_id: str, user_query: str):

    try:
        runner = Runner(
            agent=support_root_agent,
            app_name=APP_NAME,
            session_service=session_service,
        )

        # 1️⃣ Run all agents (this drives events & state_delta updates)
        await run_session(
            runner_instance=runner,
            user_query=user_query,
            session_name=chart_id,
        )

        # 2️⃣ Re-fetch the *updated* session from InMemorySessionService
        session = await session_service.get_session(
            app_name=APP_NAME,
            user_id=USER_ID,
            session_id=chart_id,
        )

        # Safety check
        if session is None:
            print("❌ No session returned from get_session")
            return None

        state = session.state or {}
        print("\nSESSION STATE:", state)
        print("STATE KEYS:", state.keys())

        chart_category   = state.get("chart_category", "other")
        chart_name       = state.get("chart_name", "")
        initial_response = state.get("initial_response", "")

        # Optional cleanup for category
        chart_category = chart_category.split(",")[0].strip()
        if chart_category not in CATEGORIES:
            chart_category = "other"

        final_result = {
            "chart_category": chart_category,
            "chart_name": chart_name,
            "initial_response": initial_response
        }

        print("\n✅ Final Aggregated Output:")
        print(final_result)

        return final_result

    except Exception as e:
        print("❌ Parallel Support Agent Error:", e)
        return None

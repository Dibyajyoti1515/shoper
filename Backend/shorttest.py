# test_message_handler.py

import asyncio
import uuid

from function.message_handler import message_handler


async def main():

    session_id = f"ORD_{uuid.uuid4().hex[:8]}"

    print("\n🚀 MESSAGE HANDLER TEST")
    print("=" * 70)
    print("Session ID:", session_id)

    user_queries = [
        "Hi, I need help with my order id 692a1bc1b3509b35900b0f36.",
        "The payment was done but I never got confirmation.",
        "The delivery is scheduled on 11/28/2025 at 10:20 PM.",
        "Can you check the status now?",
        "Also, what products are included in the order?"
    ]

    for i, q in enumerate(user_queries, start=1):
        print(f"\n--- TURN {i} ---")
        response = await message_handler(
            chart_id=session_id,
            user_query=q
        )

        print("\n✅ Final response returned:")
        print(response)


if __name__ == "__main__":
    asyncio.run(main())

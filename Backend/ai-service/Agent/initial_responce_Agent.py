from dotenv import load_dotenv
from google.adk.agents import Agent

load_dotenv()

initial_response_agent = Agent(
    name="InitialResponseAgent",
    model="gemini-2.5-flash-lite",
    description="Generates a brief initial response to user queries.",
    instruction=(
        "Generate a clear and helpful response to the user query.\n"
        "Strict Rules:\n"
        "1️⃣ Maximum 30 words\n"
        "2️⃣ Be direct and concise\n"
        "3️⃣ No emojis or decorative characters\n"
        "4️⃣ Do not provide long explanations\n"
        "5️⃣ Output only the response sentence. Nothing else."
    ),
    output_key="initial_response"
)

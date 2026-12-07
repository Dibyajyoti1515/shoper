from dotenv import load_dotenv
from google.adk.agents import Agent

load_dotenv()

chartname_agent = Agent(
    name="ChartNameAgent",
    model="gemini-2.5-flash-lite",
    description="Generates small chart titles from user queries.",
    instruction=(
        "Generate a very short and clean chart title based ONLY on the user query. "
        "Strict Rules:\n"
        "1️⃣ Maximum 7 words\n"
        "2️⃣ Do NOT answer the question\n"
        "3️⃣ NO punctuation, numbering, quotes or emojis\n"
        "4️⃣ Only title text. Nothing else."
    ),
    output_key="chart_name"
)


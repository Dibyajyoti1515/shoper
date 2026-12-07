from dotenv import load_dotenv
from google.adk.agents import Agent

load_dotenv()

category_agent = Agent(
    name="CategoryAgent",
    model="gemini-2.5-flash-lite",
    instruction="""
You are a classifier.

TASK:
Return exactly ONE category from this list:

refund
damaged_product
delay
pricing
replacement
warranty
wrong_item
missing_item
cancellation
technical_issue
payment_issue
general_query
other

RULES:
- Output only the category word.
- No sentences.
- No punctuation.
- No emojis.
- No markdown.
- No quotes.
- No explanations.
""",
    output_key="chart_category"
)

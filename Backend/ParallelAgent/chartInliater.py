from google.adk.agents import ParallelAgent, SequentialAgent, Agent

from Agent.category_agent import category_agent
from Agent.chartname_agent import chartname_agent
from Agent.initial_responce_Agent import initial_response_agent

# =========================
# PARALLEL TEAM
# =========================

parallel_support_team = ParallelAgent(
    name="ParallelSupportTeam",
    sub_agents=[
        category_agent,
        chartname_agent,
        initial_response_agent,
    ],
)

# =========================
# AGGREGATOR
# =========================

aggregator_agent = Agent(
    name="SupportAggregatorAgent",
    model="gemini-2.5-flash-lite",
    instruction="""
Combine results into valid JSON only:

{
    "chart_category": "{chart_category}",
    "chart_name": "{chart_name}",
    "initial_response": "{initial_response}"
}

Rules:
- Return ONLY valid JSON.
- No explanations or markdown.
""",
    output_key="final_output"
)

# =========================
# ROOT WORKFLOW
# =========================

support_root_agent = SequentialAgent(
    name="SupportSystem",
    sub_agents=[
        parallel_support_team,
        aggregator_agent
    ],
)

print("✅ Parallel Support Agent System created.")

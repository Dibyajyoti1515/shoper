from google.adk.agents import SequentialAgent
from Agent.database_agent import database_agent
from Agent.support_agent import support_agent

order_pipeline_agent = SequentialAgent(
    name="order_pipeline",
    sub_agents=[
        database_agent,
        support_agent
    ]
)

print("✅ Sequential order pipeline ready")

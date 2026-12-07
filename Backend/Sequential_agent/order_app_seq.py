from google.adk.agents import SequentialAgent
from google.adk.apps.app import App, ResumabilityConfig

from Agent.database_agent import database_agent
from Agent.response_agent import response_agent

order_pipeline = SequentialAgent(
    name="OrderSupportPipeline",

    sub_agents=[
        database_agent,
        response_agent
    ]
)

order_app = App(
    name="order_lookup_app",

    root_agent=order_pipeline,

    resumability_config=ResumabilityConfig(is_resumable=True),
)

print("✅ Sequential order pipeline created")

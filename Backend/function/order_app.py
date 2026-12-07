from google.adk.apps.app import App, ResumabilityConfig
from Agent.order_pipeline import order_pipeline_agent

order_app = App(
    name="order_lookup_app",
    root_agent=order_pipeline_agent,
    resumability_config=ResumabilityConfig(is_resumable=True),
)

print("✅ Resumable order app created")

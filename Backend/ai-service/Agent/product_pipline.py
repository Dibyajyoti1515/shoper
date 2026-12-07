from google.adk.agents import SequentialAgent
from Agent.support_agent import support_agent
from Agent.all_products_agent import all_products_agent


product_pipline_agent = SequentialAgent(
    name="product_pipeline",
    sub_agents=[
        all_products_agent,
        support_agent
    ]
)

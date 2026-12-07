import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI

load_dotenv()

from database import test_connection
from routes.chart_routes import router as chart_router
from routes.message_routes import router as message_router

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
app = FastAPI(title="AI Service")


@app.on_event("startup")
async def startup():
    await test_connection()


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-service"}


app.include_router(chart_router)
app.include_router(message_router)

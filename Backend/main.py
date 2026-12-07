from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import test_connection
from routes.user_routes import router as user_router
from routes.product_routes import router as product_router
from routes.order_routes import router as order_router
from routes.chart_routes import router as chart_router
from routes.message_routes import router as message_router

app = FastAPI()

# -------------------------
# ✅ CORS CONFIGURATION
# -------------------------

origins = [
    "http://localhost:5173",   # Vite React
    "http://localhost:3000",   # fallback if using CRA
    "http://127.0.0.1:5173",
    "https://your-frontend-domain.com",  # your Vercel frontend (optional)
    "*",  # allow all (use only in development)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,          # Which domains can call the API
    allow_credentials=True,
    allow_methods=["*"],            # GET, POST, DELETE, PUT
    allow_headers=["*"],            # All headers allowed
)

# -------------------------
# Startup DB
# -------------------------

@app.on_event("startup")
async def startup_db():
    await test_connection()

# -------------------------
# Routers
# -------------------------

app.include_router(user_router)
app.include_router(product_router)
app.include_router(order_router)
app.include_router(chart_router)
app.include_router(message_router)

# -------------------------
# Root Route
# -------------------------

@app.get("/")
def root():
    print("root")
    return {"message": "FastAPI + MongoDB App Running!"}

# Command:
# uvicorn main:app --host 0.0.0.0 --port 8001 --reload --log-level debug --access-log

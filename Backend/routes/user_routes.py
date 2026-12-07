from fastapi import APIRouter, HTTPException
from models.user_model import user_collection
from schema.user_schema import UserCreate, User, LoginRequest
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/users", tags=["Users"])


# Convert MongoDB result → dict
def user_helper(user) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user.get("role", "user"),
        "is_active": user.get("is_active", True),
        "is_verified": user.get("is_verified", False),
        "total_orders": user.get("total_orders", 0),
        "total_amount_paid": user.get("total_amount_paid", 0.0),
        "order_ids": user.get("order_ids", []),
        "last_order_date": user.get("last_order_date"),
        "created_at": user.get("created_at"),
        "updated_at": user.get("updated_at"),
    }


@router.post("/", response_model=User)
async def create_user(user: UserCreate):

    # Prepare user document with default values
    now = datetime.utcnow()

    user_data = {
        "name": user.name,
        "email": user.email,
        "password": user.password,    # hash later!
        "role": user.role,
        "is_active": True,
        "is_verified": False,
        "total_orders": 0,
        "total_amount_paid": 0.0,
        "order_ids": [],
        "last_order_date": None,
        "created_at": now,
        "updated_at": now
    }

    new_user = await user_collection.insert_one(user_data)
    created = await user_collection.find_one({"_id": new_user.inserted_id})

    return user_helper(created)


@router.get("/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await user_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(404, "User not found")
    return user_helper(user)

@router.post("/login")
async def login_user(login: LoginRequest):
    user_data = await user_collection.find_one({"email": login.email})

    if not user_data:
        return {"success": False, "message": "User not found"}

    # Case 2: Password incorrect
    if user_data.get("password") != login.password:
        return {"success": False, "message": "Incorrect password"}

    return {
        "success": True,
        "user": user_helper(user_data)
    }

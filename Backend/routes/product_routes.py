from fastapi import APIRouter, HTTPException
from models.product_model import product_collection
from schema.product_schema import ProductCreate, Product
from bson import ObjectId

router = APIRouter(prefix="/products", tags=["Products"])


# Convert MongoDB document → dict
def product_helper(p) -> dict:
    return {
        "id": str(p["_id"]),
        "name": p["name"],
        "price": p["price"],
        "stock": p["stock"],
        "description": p["description"],
        "discount": p["discount"],
        "mfg": p["mfg"],
        "exp": p["exp"],
    }


@router.post("/", response_model=Product)
async def create_product(product: ProductCreate):

    product_data = product.dict()  # User must not send id — backend generates it

    # Insert product
    new_product = await product_collection.insert_one(product_data)

    # Fetch created product
    created = await product_collection.find_one({"_id": new_product.inserted_id})

    return product_helper(created)


@router.get("/", response_model=list[Product])
async def list_products():
    products = []
    async for p in product_collection.find():
        products.append(product_helper(p))
    return products


@router.get("/{product_id}", response_model=Product)
async def get_product(product_id: str):

    # Validate ObjectId
    if not ObjectId.is_valid(product_id):
        raise HTTPException(400, "Invalid Product ID")

    product = await product_collection.find_one({"_id": ObjectId(product_id)})

    if not product:
        raise HTTPException(404, "Product not found")

    return product_helper(product)

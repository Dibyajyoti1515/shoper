import os

import httpx


def _headers():
    return {"x-internal-api-key": os.environ.get("INTERNAL_API_KEY", "")}


async def _get(base_url: str, path: str):
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{base_url.rstrip('/')}{path}", headers=_headers())
        if response.status_code == 404:
            return None
        response.raise_for_status()
        return response.json()


def _mongo_shape(document):
    if isinstance(document, list):
        return [_mongo_shape(item) for item in document]
    if not isinstance(document, dict):
        return document
    result = {key: _mongo_shape(value) for key, value in document.items()}
    if "id" in result:
        result["_id"] = result.pop("id")
    return result


async def get_order_by_id(order_id: str):
    value = await _get(os.getenv("ORDER_SERVICE_URL", "http://order-service:8080"), f"/orders/{order_id}")
    return _mongo_shape(value) if value else None


async def get_product_by_id(product_id: str):
    value = await _get(os.getenv("CORE_SERVICE_URL", "http://core-service:8080"), f"/products/{product_id}")
    return _mongo_shape(value) if value else None


async def get_products_by_ids(product_ids: list[str]):
    values = await _get(os.getenv("CORE_SERVICE_URL", "http://core-service:8080"), "/products/") or []
    wanted = set(product_ids)
    return _mongo_shape([item for item in values if item.get("id") in wanted])


async def get_user_by_id(user_id: str):
    value = await _get(os.getenv("CORE_SERVICE_URL", "http://core-service:8080"), f"/users/{user_id}")
    return _mongo_shape(value) if value else None


async def get_all_products():
    return await _get(os.getenv("CORE_SERVICE_URL", "http://core-service:8080"), "/products/") or []


async def get_business_summary():
    return await _get(os.getenv("ORDER_SERVICE_URL", "http://order-service:8080"), "/internal/business-summary")

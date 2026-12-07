"""Compatibility helpers backed by core and order service HTTP APIs."""
from clients.service_client import get_order_by_id, get_product_by_id, get_products_by_ids

__all__ = ["get_order_by_id", "get_product_by_id", "get_products_by_ids"]

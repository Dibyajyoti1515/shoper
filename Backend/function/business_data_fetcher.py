from bson import ObjectId

async def fetch_business_data(order_collection, product_collection):

    # --------------------------------------------------
    # KPI TOTAL STATS
    # --------------------------------------------------
    total_orders = await order_collection.count_documents({})

    kpi_pipeline = [{
        "$group": {
            "_id": None,

            "revenue": {"$sum": "$total_amount"},
            "avg_order_value": {"$avg": "$total_amount"},

            "pending_orders": {
                "$sum": {
                    "$cond": [{"$eq": ["$delivery_status", "pending"]}, 1, 0]
                }
            },

            "completed_orders": {
                "$sum": {
                    "$cond": [{"$eq": ["$is_delivered", True]}, 1, 0]
                }
            },

            "products_sold": {"$sum": {"$size": "$product_ids"}}
        }
    }]

    cursor = order_collection.aggregate(kpi_pipeline)

    kpis = {
        "total_orders": total_orders,
        "revenue": 0.0,
        "avg_order_value": 0.0,
        "pending_orders": 0,
        "completed_orders": 0,
        "products_sold": 0
    }

    async for row in cursor:
        row.pop("_id", None)
        kpis.update(row)

    # --------------------------------------------------
    # ✅ PRODUCT PERFORMANCE (FIXED)
    # --------------------------------------------------
    product_pipeline = [

        # Unpack product IDs
        {"$unwind": "$product_ids"},

        # ✅ Convert string → ObjectId
        {
            "$set": {
                "product_obj_id": {
                    "$toObjectId": "$product_ids"
                }
            }
        },

        # Aggregate per product
        {
            "$group": {
                "_id": "$product_obj_id",
                "units_sold": {"$sum": 1},
                "revenue": {"$sum": "$total_amount"}
            }
        },

        # Join products collection
        {
            "$lookup": {
                "from": product_collection.name,
                "localField": "_id",
                "foreignField": "_id",
                "as": "product"
            }
        },

        {"$unwind": "$product"},

        # Response shaping
        {
            "$project": {
                "product_id": {"$toString": "$_id"},
                "product_name": "$product.name",
                "price": "$product.price",
                "units_sold": 1,
                "revenue": 1
            }
        },

        {"$sort": {"units_sold": -1}}
    ]

    cursor = order_collection.aggregate(product_pipeline)

    product_stats = []
    async for row in cursor:
        product_stats.append(row)

    # --------------------------------------------------
    # DATE-WISE SALES
    # --------------------------------------------------
    daily_pipeline = [
        {
            "$group": {
                "_id": {
                    "$dateToString": {
                        "format": "%Y-%m-%d",
                        "date": "$order_time"
                    }
                },
                "orders": {"$sum": 1},
                "revenue": {"$sum": "$total_amount"}
            }
        },
        {"$sort": {"_id": -1}}
    ]

    cursor = order_collection.aggregate(daily_pipeline)

    daily_stats = []
    async for row in cursor:
        daily_stats.append({
            "date": row["_id"],
            "orders": row["orders"],
            "revenue": row["revenue"]
        })

    # --------------------------------------------------
    # RETURN FINAL STRUCTURE
    # --------------------------------------------------
    return {
        "kpis": kpis,
        "product_performance": product_stats,
        "daily_sales": daily_stats
    }

from bson import ObjectId


def mongo_to_json(data):
    """Recursively convert Mongo ObjectId and nested values to JSON-safe types."""

    if isinstance(data, ObjectId):
        return str(data)

    if isinstance(data, dict):
        return {k: mongo_to_json(v) for k, v in data.items()}

    if isinstance(data, list):
        return [mongo_to_json(i) for i in data]

    return data

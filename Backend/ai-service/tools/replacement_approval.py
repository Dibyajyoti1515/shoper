from google.adk.tools.tool_context import ToolContext

def request_replacement_approval(order_id: str, tool_context: ToolContext):

    # 1️⃣ If no decision yet → PAUSE
    if not tool_context.tool_confirmation:
        tool_context.request_confirmation(
            hint=f"Approve replacement for order {order_id}?",
            payload={"order_id": order_id}
        )
        return {
            "status": "pending",
            "message": "Replacement requires human approval"
        }

    # 2️⃣ RESUME: human decision available
    if tool_context.tool_confirmation.confirmed:
        return {
            "status": "approved",
            "order_id": order_id,
            "message": "Replacement approved"
        }

    return {
        "status": "rejected",
        "order_id": order_id,
        "message": "Replacement rejected"
    }

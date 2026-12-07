#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8080}"
EMAIL="smoke-$(date +%s)@example.test"

user_json=$(curl -fsS -X POST "$BASE_URL/users/" -H 'Content-Type: application/json' -d "{\"name\":\"Smoke User\",\"email\":\"$EMAIL\",\"password\":\"smoke-password\",\"role\":\"user\"}")
user_id=$(printf '%s' "$user_json" | jq -r '.id')
curl -fsS -X POST "$BASE_URL/users/login" -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\",\"password\":\"smoke-password\"}" >/dev/null
curl -fsS "$BASE_URL/products/" >/dev/null
order_json=$(curl -fsS -X POST "$BASE_URL/orders/" -H 'Content-Type: application/json' -d "{\"user_id\":\"$user_id\",\"product_ids\":[],\"total_amount\":0}")
order_id=$(printf '%s' "$order_json" | jq -r '.id')
curl -fsS "$BASE_URL/orders/$order_id" >/dev/null
curl -fsS "$BASE_URL/orders/chart-data" >/dev/null
chart_json=$(curl -fsS -X POST "$BASE_URL/chat/entry" -H 'Content-Type: application/json' -d "{\"user_id\":\"$user_id\",\"query\":\"I need help with my order\"}")
chart_id=$(printf '%s' "$chart_json" | jq -r '.data._id')
curl -fsS -X POST "$BASE_URL/messages/" -H 'Content-Type: application/json' -d "{\"chart_id\":\"$chart_id\",\"role\":\"user\",\"message\":\"Can you help me?\"}" >/dev/null
printf 'Smoke flow passed for user %s, order %s, chart %s\n' "$user_id" "$order_id" "$chart_id"

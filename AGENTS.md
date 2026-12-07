# Repository Guide

This file records the project layout and the rules agents should follow when working in this repository. The repository root is `D:/shoper`.

## Workspace map

```text
D:/shoper/
├── AGENTS.md                     # This guide
├── README.md                     # Architecture and local run instructions
├── .gitignore
├── Backend/
│   ├── .env.example               # Compose environment template
│   ├── docker-compose.yml         # MongoDB, three services, and gateway
│   ├── README.md                  # Backend service overview
│   ├── ai-service/                # FastAPI, Google ADK, charts/messages
│   │   ├── .env.example
│   │   ├── Dockerfile
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── queries.py              # Compatibility re-exports for HTTP clients
│   │   ├── requirements.txt
│   │   ├── Agent/                  # ADK agent definitions
│   │   ├── ParallelAgent/
│   │   ├── Sequential_agent/
│   │   ├── clients/                 # Core/order HTTP clients
│   │   ├── config/                  # ADK session configuration
│   │   ├── function/                # Agent workflows and handlers
│   │   ├── models/                  # Charts and messages collection handles
│   │   ├── routes/                  # /chat and /messages
│   │   ├── schema/                  # Chart/message Pydantic schemas
│   │   ├── tests/test_product_lookup.py
│   │   ├── tools/                   # ADK tools
│   │   └── utils/
│   ├── core-service/               # Node 20 / Express; users and products
│   │   ├── .env.example
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── src/
│   │       ├── config/              # MongoDB connection
│   │       ├── middleware/          # Internal key and error handling
│   │       ├── models/              # User/product collection access
│   │       ├── routes/              # /users and /products
│   │       ├── schemas/             # Zod request schemas
│   │       └── services/            # User/product logic
│   ├── order-service/              # Node 20 / Express; orders
│   │   ├── .env.example
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── src/
│   │       ├── config/
│   │       ├── middleware/
│   │       ├── models/
│   │       ├── payments/            # Unmounted skeleton; no payment behavior
│   │       ├── routes/              # /orders and protected /internal routes
│   │       ├── schemas/             # Zod request schemas
│   │       └── services/            # Order and business summary logic
│   └── gateway/
│       ├── .env.example
│       ├── Dockerfile
│       ├── cors.conf
│       └── nginx.conf.template
├── Frontend/                       # Existing Vite/React app; leave unchanged
│   └── src/                         # UI, API clients, components, and pages
└── scripts/smoke.sh                # Curl smoke flow through gateway
```

The repository also contains `.git/` and `.git-history-preserved/`; these are Git metadata/history, not application source.

## Service ownership and routes

| Service | Public paths through gateway | MongoDB collections |
|---|---|---|
| `ai-service` | `/chat/*`, `/messages/*` | `charts`, `messages` |
| `core-service` | `/users/*`, `/products/*` | `users`, `products` |
| `order-service` | `/orders/*` | `orders` |
| `order-service` internal | `/internal/business-summary` | `orders`; product details come from core over HTTP |
| `gateway` | `GET /`, `GET /health` | None |

All services use the `shop_db` database. `MONGO_URL` is environment-configured. The AI service must not query users, products, or orders directly; use `ai-service/clients/service_client.py`. Core/order service-to-service requests carry `x-internal-api-key`; the gateway injects this header on public requests to those services. Keep internal routes protected by the same key.

The order chart route must remain registered before the dynamic `/:order_id` route. The SQLite ADK session database belongs to the AI service and is persisted by the `ai_sessions` Compose volume.

## Local configuration

- Copy `Backend/.env.example` to `Backend/.env` for Compose. Set a private `INTERNAL_API_KEY` and a valid `GOOGLE_API_KEY` for ADK chat.
- Service-specific `.env.example` files are templates for standalone development; do not commit real `.env` files or credentials.
- Compose publishes only gateway port `8080`.
- `ALLOWED_ORIGINS` configures gateway CORS. The default is `http://localhost:5173`; pipe-separated regex alternatives may be supplied for additional origins.

## Compatibility constraint

Do not modify `Frontend/` unless the user explicitly changes that constraint. Most frontend API calls use `VITE_API_BASE_URL`; however, `Frontend/src/components/ChatInterface.tsx` and `Frontend/src/services/chatApi.ts` contain a hardcoded `http://127.0.0.1:8001` URL. Those requests cannot reach the gateway on `8080` while both the unchanged-frontend constraint and the single-public-port constraint remain in force. Keep this limitation visible in any integration notes.

## Change guidelines

- Preserve existing paths, HTTP methods, successful response fields, and request bodies.
- Keep collection access within each owning service; use HTTP clients for cross-service reads.
- Preserve plain-text password behavior; do not add password hashing or payment behavior.
- Keep secrets out of source and logs. Use `.env.example` placeholders only.
- Keep each service's `/health` endpoint and structured folders in place.
- Do not edit frontend files as part of backend restructuring work.

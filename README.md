# Shoper

Shoper is a small commerce application with a React storefront, a FastAPI service, MongoDB persistence, and Google ADK based support agents.

## Contents

- [Architecture](#architecture)
- [Request flows](#request-flows)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Run locally](#run-locally)
- [Configuration and deployment notes](#configuration-and-deployment-notes)
- [Repository layout](#repository-layout)

## Architecture

```mermaid
flowchart LR
    Shopper[Shopper / Admin]
    Browser[React + TypeScript SPA\nVite, React Router, React Query]
    API[FastAPI application\nBackend/main.py]
    Users[User routes]
    Products[Product routes]
    Orders[Order routes]
    Chat[Chat and message routes]
    Mongo[(MongoDB\nshop_db)]
    ADK[Google ADK agents\nGemini models]
    Search[Google Search tool]

    Shopper --> Browser
    Browser -->|HTTP / JSON| API
    API --> Users
    API --> Products
    API --> Orders
    API --> Chat
    Users --> Mongo
    Products --> Mongo
    Orders --> Mongo
    Chat --> Mongo
    Chat --> ADK
    ADK --> Search
```

The backend registers five route groups: `/users`, `/products`, `/orders`, `/chat`, and `/messages`. MongoDB collections are `users`, `products`, `orders`, `charts`, and `messages`. The support paths use Google ADK agents and Gemini; the support root agent also has a Google Search tool configured.

## Request flows

### Storefront requests

```mermaid
sequenceDiagram
    actor Shopper
    participant UI as React page
    participant Axios as Axios API client
    participant API as FastAPI
    participant DB as MongoDB

    Shopper->>UI: Browse, sign in, or place order
    UI->>Axios: GET /products/ or POST /users, /users/login, /orders/
    Axios->>API: HTTP request with JSON
    API->>DB: Read or write collection
    DB-->>API: Document(s)
    API-->>Axios: JSON response
    Axios-->>UI: Render result / navigate
```

The configured Axios client in `Frontend/src/config/api.ts` reads `VITE_API_BASE_URL`. Product browsing, account forms, cart checkout, and order history use that client.

### Support chat: new conversation

```mermaid
sequenceDiagram
    actor Shopper
    participant UI as Chat UI
    participant API as POST /chat/entry
    participant Intake as Intake / ADK agents
    participant DB as MongoDB

    Shopper->>UI: Start chat with user_id and query
    UI->>API: POST /chat/entry
    API->>Intake: Generate category, title, and initial reply
    Intake-->>API: Agent result
    API->>DB: Insert chart and user/agent messages
    API->>DB: Update chart history
    API-->>UI: Chart, initial reply, category, and title
```

### Support chat: follow-up and history

```mermaid
sequenceDiagram
    actor Shopper
    participant UI as Chat UI
    participant API as /messages
    participant DB as MongoDB
    participant Router as Role-based agent routing
    participant Agent as Support or business manager agent

    Shopper->>UI: Send message for chart_id
    UI->>API: POST /messages/ with chart_id and message
    API->>DB: Resolve chart and user role, then store user message
    API->>DB: Read recent messages and update chart summary
    API->>Router: Build prompt with summary and query
    alt User role is admin
        Router->>DB: Fetch business data
        Router->>Agent: Ask business manager agent
    else Regular user
        Router->>Agent: Ask support agent
    end
    Agent-->>API: Reply
    API->>DB: Store agent reply
    API->>DB: Read full chart history
    API-->>UI: Full message history
```

`Frontend/src/services/chatApi.ts` currently uses a fixed `http://127.0.0.1:8001` base URL for chat. Set this to the deployed backend URL when deploying the chat UI, or update the service to use the shared configured Axios client.

## API reference

All request and response bodies are JSON. Start the backend and open `/docs` for FastAPI's interactive OpenAPI reference.

| Method | Path | Purpose | Request body / response |
| --- | --- | --- | --- |
| `GET` | `/` | Health-style welcome response | Returns a message string |
| `POST` | `/users/` | Register user | `{ "name", "email", "password", "role?" }` → user object |
| `POST` | `/users/login` | Login | `{ "email", "password" }` → `{ "success", "user?", "message?" }` |
| `GET` | `/users/{user_id}` | Get user by Mongo ID | → user object |
| `GET` | `/products/` | List products | → product array |
| `POST` | `/products/` | Create product | `{ "name", "price", "stock", "description", "discount", "mfg", "exp" }` → product |
| `GET` | `/products/{product_id}` | Get product by Mongo ID | → product object |
| `POST` | `/orders/` | Place order | `{ "user_id", "product_ids", "total_amount", "delivery_user_id?" }` → order object |
| `GET` | `/orders/chart-data` | Seven-day sales totals by weekday | → `{ "labels", "data", "label" }` |
| `GET` | `/orders/user/{user_id}` | List a user's orders | → order array |
| `GET` | `/orders/{order_id}` | Get order by Mongo ID | → order object |
| `POST` | `/chat/entry` | Start a support conversation | `{ "user_id", "query", "chart_summary?" }` → `{ "data", "agent_reply", "chart_category", "chart_name" }` |
| `POST` | `/messages/` | Save user message, run agent, and return chart history | `{ "chart_id", "role", "message", "category?", "case_id?", "order_id?" }` → message array |
| `GET` | `/messages/{chart_id}` | Read a chart's messages | → message array |

### Example calls

```bash
# List products
curl http://localhost:8001/products/

# Create a support conversation
curl -X POST http://localhost:8001/chat/entry \
  -H "Content-Type: application/json" \
  -d '{"user_id":"<user-id>","query":"Where is my order?"}'

# Place an order
curl -X POST http://localhost:8001/orders/ \
  -H "Content-Type: application/json" \
  -d '{"user_id":"<user-id>","product_ids":["<product-id>"],"total_amount":799.5,"delivery_user_id":null}'
```

### Common response fields

- **User:** `id`, `name`, `email`, `role`, account flags, order totals, and timestamps.
- **Product:** `id`, `name`, `price`, `stock`, `description`, `discount`, `mfg`, and `exp`.
- **Order:** `id`, `user_id`, `product_ids`, `total_amount`, `order_time`, delivery status, and estimated delivery time.
- **Message:** `id`, `chart_id`, `role`, `message`, optional category/case/order IDs, and timestamp.

## Data model

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ CHARTS : starts
    CHARTS ||--o{ MESSAGES : contains
    PRODUCTS }o--o{ ORDERS : referenced_by_product_ids

    USERS {
        ObjectId _id
        string name
        string email
        string password
        string role
    }
    PRODUCTS {
        ObjectId _id
        string name
        float price
        int stock
        float discount
    }
    ORDERS {
        ObjectId _id
        string user_id
        string[] product_ids
        float total_amount
        string delivery_status
    }
    CHARTS {
        ObjectId _id
        string user_id
        string chart_name
        string chart_summary
    }
    MESSAGES {
        ObjectId _id
        string chart_id
        string role
        string message
        datetime timestamp
    }
```

The API serializes MongoDB `_id` values as string `id` fields. Product IDs and order IDs in order documents are stored as strings.

## Run locally

### Backend

```bash
cd Backend
python -m venv .venv
# Activate the virtual environment, then:
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

The backend Dockerfile uses port `8080`; local development above uses `8001` to match the chat service's current URL. The startup hook pings MongoDB. The agent code uses Google ADK/Gemini; provide the Google API credentials expected by Google GenAI in the backend environment before using agent-backed chat.

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

Set `VITE_API_BASE_URL` to the backend origin (for local development, `http://127.0.0.1:8001`) for pages using the shared Axios client. Vite environment variables are embedded in the browser bundle and must not contain private credentials.

## Configuration and deployment notes

- MongoDB connection configuration currently lives in `Backend/database.py`. Move the connection string to a server-side environment variable before deploying; never put database credentials in frontend configuration or commit them to source control.
- The frontend's shared API client reads `VITE_API_BASE_URL`, while `Frontend/src/services/chatApi.ts` has a separate hardcoded local URL. Chat requests will target the visitor's own machine in a production build until that URL is made configurable.
- CORS is configured in `Backend/main.py`; replace the permissive wildcard with the deployed frontend origin for production.
- The login route compares the submitted password directly with the stored value. Password hashing and proper authentication/session handling are not implemented yet.
- Orders currently store client-supplied `total_amount` and product IDs; the API does not reserve/decrement stock or calculate totals server-side.
- `GET /orders/chart-data` returns weekday buckets for the last seven days; bucket labels are Monday through Sunday.

## Repository layout

```text
Backend/
  Agent/           ADK agents and agent pipelines
  ParallelAgent/   Support intake agent configuration
  function/        Chat, summary, order, and business workflows
  models/          MongoDB collection bindings
  routes/          FastAPI endpoint handlers
  schema/          Pydantic request and response models
  main.py          FastAPI app, CORS, startup, and router registration
Frontend/
  src/pages/       Storefront, account, cart, and order pages
  src/components/  UI and chat components
  src/config/      Shared Axios API client
  src/services/    Chat API helper
```


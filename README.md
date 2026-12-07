# Shoper

Shoper is split into three backend services behind a single nginx gateway. The frontend keeps its existing API paths and should point `VITE_API_BASE_URL` at `http://localhost:8080`.

```mermaid
flowchart LR
  FE[Frontend] -->|8080| GW[nginx gateway]
  GW -->|/users, /products| CORE[core-service]
  GW -->|/orders| ORD[order-service]
  GW -->|/chat, /messages| AI[ai-service]
  CORE --> DB[(MongoDB shop_db)]
  ORD --> DB
  AI --> DB
  AI -. HTTP with INTERNAL_API_KEY .-> CORE
  AI -. HTTP with INTERNAL_API_KEY .-> ORD
  ORD -. product lookup with INTERNAL_API_KEY .-> CORE
```

## Run locally

1. Copy `Backend/.env.example` to `Backend/.env` and set a private `INTERNAL_API_KEY` and your `GOOGLE_API_KEY`. MongoDB defaults to the compose service; set `MONGO_URL` only when using a separate MongoDB instance.
2. From `Backend/`, run `docker compose up --build`.
3. From `Frontend/`, set `VITE_API_BASE_URL` to `http://localhost:8080` in the launch environment and run Vite on port `5173` (for example, in PowerShell: `$env:VITE_API_BASE_URL='http://localhost:8080'; npm run dev -- --host localhost --port 5173`).
4. Check `http://localhost:8080/health`. Use `bash scripts/smoke.sh` from the repository root for the API smoke flow (requires curl, jq, a running stack, and a valid Google API key for `/chat/entry`).

Only the gateway publishes a port. The default allowed browser origin is `http://localhost:5173`; `ALLOWED_ORIGINS` accepts a pipe-separated list of origins or regex alternatives for nginx.

**Frontend compatibility limit:** `Frontend/src/components/ChatInterface.tsx` and `Frontend/src/services/chatApi.ts` currently hardcode `http://127.0.0.1:8001`. Those chat requests cannot reach the gateway on `8080` while keeping `Frontend/` unchanged and exposing only one public port. Other API calls that use `VITE_API_BASE_URL` can use the gateway as described above.

## Environment variables

| Variable | Used by | Purpose | Default |
|---|---|---|---|
| `MONGO_URL` | all services | MongoDB server URI; database is always `shop_db` | `mongodb://mongo:27017` |
| `INTERNAL_API_KEY` | gateway, core, order, AI | Shared key for gateway and service-to-service requests | Local compose fallback; replace for use beyond local development |
| `ALLOWED_ORIGINS` | gateway | Regex alternatives for permitted browser origins | `http://localhost:5173` |
| `GOOGLE_API_KEY` | AI | Google ADK / Gemini credential | unset |
| `GOOGLE_GENAI_USE_VERTEXAI` | AI | ADK provider setting | `false` |
| `LOG_LEVEL` | AI | Python logging level | `INFO` |

Each service also has a `.env.example` beside its Dockerfile. Backend-specific architecture and ownership notes are in [Backend/README.md](Backend/README.md).

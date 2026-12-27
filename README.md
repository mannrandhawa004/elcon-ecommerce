# CommerceOS

A production-style, modular e-commerce platform (backend + frontend) designed for learning and real-world growth.

## Project structure

```text
commerceos/
├── backend/                 # API server (Node.js + TypeScript)
│   ├── src/
│   │   ├── config/          # Env validation + infra config (db, redis, cors)
│   │   ├── modules/         # Feature modules (the core of the app)
│   │   ├── middleware/      # Express middleware (auth, errors, validation)
│   │   ├── routes/          # Central route mounting (/api/v1)
│   │   ├── shared/          # Cross-cutting code (errors, responses, lib)
│   │   ├── database/        # Migrations/seeds (ORM-agnostic placeholder)
│   │   ├── jobs/            # Queues/workers/processors for background work
│   │   ├── events/          # Domain event definitions/handlers
│   │   ├── sockets/         # Real-time (Socket.IO) handlers
│   │   ├── types/           # Global type augmentations (e.g. Express)
│   │   ├── docs/            # API docs (OpenAPI/Swagger setup)
│   │   ├── tests/           # Integration/e2e tests
│   │   ├── app.ts           # Express app composition (testable)
│   │   └── server.ts        # Bootstraps infra + starts server + shutdown
│   ├── .env.example
│   ├── Dockerfile
│   └── tsconfig.json
│
├── frontend/                # Web app (Next.js-style structure)
│   ├── src/
│   │   ├── app/             # Route groups: (storefront), (admin), (pos), login
│   │   ├── components/      # UI/layout/shared components
│   │   ├── features/        # Feature-level UI + hooks + api calls
│   │   ├── lib/             # API client, utilities
│   │   ├── services/        # API/service wrappers
│   │   ├── stores/          # Client state (e.g. Zustand)
│   │   ├── hooks/           # Reusable hooks
│   │   ├── types/           # Shared frontend types
│   │   ├── config/          # Frontend config/env
│   │   └── providers/       # App-wide providers
│   └── Dockerfile
│
├── docs/                    # Architecture, DB design, workflows, progress
├── docker-compose.yml       # Local Postgres + Redis + apps
└── README.md
```

## Why this structure is production-friendly

- **Modular by feature**: each domain (products, orders, auth) owns its routes, controllers, services, schemas, and data access. This scales better than grouping by "all controllers".
- **Clear boundaries**: `controller -> service -> repository` separates HTTP, business rules, and data access.
- **Validated config**: env vars are validated once at startup (`config/env.ts`) so bad config fails fast.
- **Consistent errors/responses**: typed errors + a global error handler + a standard success envelope.
- **Operational basics**: health endpoint, graceful shutdown, Docker, `.env.example`, and a place for jobs/events.
- **Testable app**: `app.ts` builds the app; `server.ts` runs it.

## Backend module pattern (see `backend/src/modules/products`)

```text
modules/products/
  controllers/   # HTTP in/out
  services/      # business logic
  repositories/  # DB queries
  routes/        # endpoint wiring (auth + validation + handler)
  schemas/       # request validation
  types/         # DTOs/interfaces
  index.ts       # public module exports
```

## Getting started (local)

1. Copy env file:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Start infrastructure:
   ```bash
   docker compose up -d postgres redis
   ```
3. Install deps and run the backend (once `package.json` scripts are added):
   ```bash
   cd backend
   npm install
   npm run dev
   ```

## Suggested next steps

- Pick an ORM (Prisma/Drizzle) and implement `config/database.ts` + migrations.
- Add real auth (password hashing, JWT issue/verify, refresh token rotation).
- Add request logging, rate limiting, and OpenAPI docs.
- Add tests (unit for services, integration for routes).
- Implement modules one by one: `auth -> organizations/stores -> products -> inventory -> cart/orders -> payments`.

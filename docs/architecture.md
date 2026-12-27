# Architecture

## Goals

- **Modular**: each business domain is isolated in a module.
- **Maintainable**: clear layers with single responsibilities.
- **Production-ready basics**: config validation, error handling, security middleware, graceful shutdown, Docker.
- **Scalable**: easy to add modules, background jobs, and new apps (admin/pos/storefront).

## Backend layers

Request flow:

```text
HTTP Request
  -> route (wires middleware)
  -> middleware (auth, validation, rate limit)
  -> controller (HTTP adapter)
  -> service (business rules)
  -> repository (DB access)
  -> DB / external services
```

### What each layer does

- **Route**: declares the endpoint contract. No logic.
- **Controller**: translates HTTP -> service call -> HTTP response. No business rules.
- **Service**: the "use case" layer. Enforces business rules, coordinates repos/transactions/events.
- **Repository**: reads/writes data. No decisions.
- **Schema**: validates input at the edge (Zod). Bad data never reaches services.
- **Shared errors/responses**: consistent API behavior.

## Why this matters (common beginner mistakes)

- Putting DB queries in routes/controllers makes code hard to test and reuse.
- Throwing random strings makes error handling inconsistent.
- Reading `process.env` everywhere causes late, confusing failures.
- One giant `utils` folder becomes a junk drawer; prefer `shared/` with clear purpose.

## Module boundaries

- A module owns its own routes, logic, and data access.
- Other modules should use a module's public `index.ts` exports or call its service.
- Avoid cross-module repository imports (tight coupling).
- For cross-module side effects, prefer domain events (e.g. `order.paid` -> inventory decrement, email, analytics).

## Cross-cutting concerns

- **Config**: `config/env.ts` validates env once at boot.
- **Auth**: `authenticate` verifies identity; `authorize` checks roles/permissions.
- **Errors**: throw `AppError` subclasses; `errorHandler` formats the response.
- **Logging**: use the shared logger (swap to pino in production).
- **Background work**: use `jobs/` for emails, reports, syncs, webhooks.
- **Realtime**: `sockets/` for live order/POS updates.

## Suggested evolution path

1. **MVP**: auth, org/store, products, inventory, cart, orders.
2. **Commerce**: payments, shipping, returns, promotions.
3. **Ops**: POS, reports, audit logs, notifications.
4. **Scale**: caching, queues, read replicas, observability, rate limiting, idempotency keys.

## Frontend structure

- `app/` uses route groups for separate surfaces: storefront, admin, POS.
- `features/` holds feature-specific UI + data fetching.
- `components/ui` for reusable primitives; `components/layout` for shells/nav.
- `lib/api-client.ts` centralizes HTTP calls (auth headers, error handling).

Keep feature logic close to the feature; move to `shared`/`components` only when reused.
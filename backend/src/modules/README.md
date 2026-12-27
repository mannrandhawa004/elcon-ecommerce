# Modules

Each feature lives in its own module. This keeps the codebase modular and scalable as the product grows.

## Standard module layout

```
modules/
  products/
    controllers/    # HTTP layer: parse request, call service, return response
    services/       # Business logic: rules, orchestration, transactions
    repositories/   # Data access: DB queries only
    routes/         # Express routes: wire auth + validation + controller
    schemas/        # Zod/Joi schemas for request validation
    types/          # DTOs and domain interfaces
    index.ts        # Public exports (router, types) — the module's "API"
```

## Rules of thumb

- **Controller**: no business logic, no DB calls. Thin.
- **Service**: no `req`/`res`. Throws typed errors (`NotFoundError`, etc.).
- **Repository**: no business rules. Just data access.
- **Schemas**: validate at the boundary (middleware) so services trust inputs.
- **Index**: other modules import from `../products` (index), not deep paths.

## Dependency direction

`routes -> controllers -> services -> repositories -> database`

Shared code goes in `src/shared/`. Cross-module calls should go through a
service (or an event) — avoid importing another module's repository directly.

## When to add more folders

- `events/` — domain event handlers for this module
- `jobs/` — background jobs owned by this module
- `utils/` — module-only helpers (if truly not shared)
- `__tests__/` — unit/integration tests for the module

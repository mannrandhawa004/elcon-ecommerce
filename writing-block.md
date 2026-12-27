# CommerceOS — Complete Production-Ready Development Guide

**Project:** CommerceOS  
**Type:** Multi-store Fashion E-commerce & Retail Management Platform  
**Architecture:** Modular Monolith  
**Backend:** Node.js, Express.js, TypeScript, MongoDB, Mongoose  
**Frontend:** Next.js, TypeScript, Tailwind CSS  
**Infrastructure:** Docker, Redis, BullMQ, Nginx  
**Estimated development period:** 9–12 months  
**Development approach:** Self-implementation with production-oriented engineering practices

---

# 1. Project Overview

CommerceOS is a complete commerce and retail management platform designed for fashion and clothing businesses.

It combines:

1. E-commerce storefront.
2. Product catalog management.
3. Inventory management.
4. Multi-store management.
5. Warehouse management.
6. Point of Sale (POS).
7. Offline POS functionality.
8. Order management.
9. Payment processing.
10. Shipping and delivery management.
11. Returns and refunds.
12. Customer management.
13. Employee management.
14. Role-based access control.
15. Reports and analytics.
16. Notifications.
17. Background processing.
18. Audit logging.

The system should support approximately 3,000–5,000 products initially, with an architecture that can grow as the business expands.

## 1.1 Business requirements

The platform must support:

- One organization initially, with architecture prepared for multiple organizations.
- Multiple physical stores.
- Multiple warehouses.
- Online and offline sales.
- Different product categories.
- Product variations such as size, color, material and fit.
- Different SKUs and barcodes for variants.
- Central inventory management.
- Store-level inventory management.
- Inventory transfers.
- Online payment processing.
- Cash and card payments through POS.
- Multiple employees and access levels.
- Store-specific permissions.
- Offline transactions and synchronization.
- Complete sales and inventory history.

## 1.2 Important business rules

These rules should guide your entire implementation.

| Concept | Rule |
|---|---|
| Organization | Owns business data |
| Store | Physical or online sales location |
| Warehouse | Physical inventory location |
| Product | Describes a catalog item |
| ProductVariant | Represents one sellable combination |
| SKU | Unique identifier for a variant within an organization |
| Barcode | Optional unique scannable identifier |
| Inventory | Maintained per variant and warehouse |
| Order | Stores product and price snapshots |
| Payment | Separate from the order |
| Inventory movement | Append-only history |
| Employee | Employment record, separate from login identity |
| User | Authentication identity |
| RoleAssignment | Defines permissions and scope |

**Critical rules:**

- Never store inventory directly inside Product documents.
- Never use floating-point numbers for money.
- Never trust prices submitted by the browser.
- Never assume payment succeeded because the frontend says it did.
- Never rely on Redis locks alone to prevent overselling.
- Never delete historical orders or inventory movements.
- Never expose internal cost prices to storefront customers.
- Never allow a user to access another organization's records.

---

# 2. Technology Stack

## 2.1 Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | HTTP server |
| TypeScript | Type safety |
| MongoDB | Primary database |
| Mongoose | ODM |
| Zod | Request and data validation |
| JWT | Access authentication |
| bcrypt | Password hashing |
| Redis | Cache, locks and temporary state |
| BullMQ | Background jobs |
| Socket.IO | Real-time updates |
| Pino | Structured logging |
| Helmet | HTTP security headers |
| Multer | Multipart uploads |
| Sharp | Image processing |
| Cloudinary | Product image storage |
| Razorpay | Indian payment integration |
| Stripe | International payment integration |

## 2.2 Frontend

| Technology | Purpose |
|---|---|
| Next.js App Router | Frontend framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| Zustand | Client state |
| TanStack Query | Server state |
| React Hook Form | Forms |
| Zod | Form validation |
| Dexie / IndexedDB | Offline POS storage |
| Socket.IO Client | Real-time updates |

## 2.3 Infrastructure and development

- Docker and Docker Compose.
- MongoDB replica set for transaction support.
- Redis.
- Nginx.
- GitHub Actions.
- Vitest.
- Supertest.
- Playwright.
- k6.
- Sentry.
- OpenAPI / Swagger.

---

# 3. System Architecture

Use a **modular monolith** initially.

Do not create microservices just for the sake of using microservices. Keep clear module boundaries so that modules can be extracted later if necessary.

## 3.1 Monorepo structure

```text
commerceos/
│
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── config/
│   │       ├── database/
│   │       ├── middleware/
│   │       ├── shared/
│   │       ├── modules/
│   │       ├── app.ts
│   │       └── server.ts
│   │
│   ├── web/
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── features/
│   │       ├── hooks/
│   │       ├── lib/
│   │       ├── stores/
│   │       └── types/
│   │
│   └── worker/
│       └── src/
│           ├── queues/
│           ├── processors/
│           ├── workers/
│           ├── services/
│           └── server.ts
│
├── packages/
│   ├── shared/
│   ├── database/
│   ├── validation/
│   ├── types/
│   ├── ui/
│   └── config/
│
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   └── scripts/
│
├── docs/
│   ├── architecture/
│   ├── database/
│   ├── api/
│   ├── decisions/
│   └── checkpoints/
│
├── docker-compose.yml
├── pnpm-workspace.yaml
└── README.md
```

## 3.2 Backend module structure

Use functionality-based modules.

Example:

```text
modules/
└── products/
    ├── models/
    ├── types/
    ├── dto/
    ├── validators/
    ├── repositories/
    ├── services/
    ├── controllers/
    ├── routes/
    ├── policies/
    ├── mappers/
    ├── events/
    ├── tests/
    └── product.module.ts
```

Responsibilities:

- Models: MongoDB schemas.
- Types: TypeScript interfaces.
- DTOs: Request and response contracts.
- Validators: Zod schemas.
- Repositories: Database operations.
- Services: Business logic.
- Controllers: HTTP request handling.
- Routes: Endpoint definitions.
- Policies: Authorization and business access rules.
- Mappers: Convert database records into response DTOs.
- Events: Module integration events.
- Tests: Unit and integration tests.

---

# 4. Complete Module Inventory

The following is the complete planned functionality inventory.

## Module 1 — Project Infrastructure

### Functionalities

- Monorepo initialization.
- pnpm workspace setup.
- TypeScript configuration.
- Express setup.
- Next.js setup.
- MongoDB connection.
- Redis connection.
- Docker Compose.
- Environment configuration.
- Global error handler.
- Global response handler.
- Request validation.
- Request logging.
- Security headers.
- CORS.
- Rate limiting.
- Health checks.
- Graceful shutdown.
- API versioning.
- OpenAPI documentation.

### Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Application health |
| GET | `/api/v1/health/live` | Liveness |
| GET | `/api/v1/health/ready` | Readiness |
| GET | `/api/v1/health/dependencies` | Dependency health |

### Production requirements

- Never expose environment secrets.
- Validate environment variables at startup.
- Use structured logs.
- Handle unhandled rejections.
- Handle uncaught exceptions.
- Support graceful termination.
- Separate liveness from readiness.
- Use consistent API response formats.

---

## Module 2 — Authentication

### Functionalities

- Customer registration.
- Employee login.
- Password hashing.
- Login validation.
- Access token generation.
- Refresh token generation.
- Refresh token rotation.
- Logout.
- Logout from all devices.
- Session management.
- Forgot password.
- Password reset.
- Change password.
- Email verification.
- Account activation.
- Account blocking.
- Login attempt protection.
- Session expiration.
- Suspicious login tracking.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/auth/register` |
| POST | `/api/v1/auth/login` |
| POST | `/api/v1/auth/refresh` |
| POST | `/api/v1/auth/logout` |
| POST | `/api/v1/auth/logout-all` |
| GET | `/api/v1/auth/me` |
| POST | `/api/v1/auth/forgot-password` |
| POST | `/api/v1/auth/reset-password` |
| POST | `/api/v1/auth/change-password` |
| POST | `/api/v1/auth/verify-email` |
| POST | `/api/v1/auth/resend-verification` |
| GET | `/api/v1/auth/sessions` |
| DELETE | `/api/v1/auth/sessions/:sessionId` |

### Security requirements

- Use bcrypt or Argon2.
- Store hashed refresh tokens.
- Rotate refresh tokens.
- Detect refresh token reuse.
- Use HttpOnly, Secure, SameSite cookies for browser authentication.
- Implement CSRF protection for cookie-authenticated state-changing requests.
- Never return passwords or token hashes.
- Apply login rate limits.
- Do not reveal whether an email exists during password recovery.

---

## Module 3 — User Management

### Functionalities

- List users.
- View user details.
- Update user profile.
- Activate user.
- Deactivate user.
- Block user.
- Search users.
- Filter users.
- View login history.
- View active sessions.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/users` |
| GET | `/api/v1/users/:userId` |
| PATCH | `/api/v1/users/:userId` |
| PATCH | `/api/v1/users/:userId/status` |
| GET | `/api/v1/users/:userId/sessions` |
| GET | `/api/v1/users/:userId/activity` |

---

## Module 4 — Role-Based Access Control (RBAC)

### Functionalities

- Create roles.
- Update roles.
- Delete custom roles.
- List permissions.
- Assign roles.
- Remove role assignments.
- Organization-level permissions.
- Store-level permissions.
- Global permissions.
- Multiple roles per user.
- Permission checking middleware.
- Scope validation.
- System role protection.

### Initial roles

1. Super Admin.
2. Store Manager.
3. Inventory Manager.
4. Sales Staff.
5. Customer.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/roles` |
| POST | `/api/v1/roles` |
| GET | `/api/v1/roles/:roleId` |
| PATCH | `/api/v1/roles/:roleId` |
| DELETE | `/api/v1/roles/:roleId` |
| GET | `/api/v1/permissions` |
| POST | `/api/v1/role-assignments` |
| GET | `/api/v1/role-assignments` |
| PATCH | `/api/v1/role-assignments/:assignmentId` |
| DELETE | `/api/v1/role-assignments/:assignmentId` |
| GET | `/api/v1/users/:userId/permissions` |

### Production requirements

- Check permissions on the backend.
- Never rely on frontend route hiding.
- Enforce organization and store scope.
- Prevent privilege escalation.
- Protect system roles.
- Revoke employee access when employment ends.
- Avoid stale permission caches.

---

## Module 5 — Organization Management

### Functionalities

- Organization creation through controlled bootstrap.
- Organization profile.
- Organization settings.
- Currency.
- Timezone.
- Contact information.
- Organization status.
- Organization configuration.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/organizations/current` |
| PATCH | `/api/v1/organizations/current` |
| GET | `/api/v1/organizations/current/settings` |
| PATCH | `/api/v1/organizations/current/settings` |

All organization-owned business documents should contain `organizationId`.

---

## Module 6 — Store Management

### Functionalities

- Create store.
- Update store.
- List stores.
- Store details.
- Activate/deactivate store.
- Store address.
- Store contact details.
- Store opening hours.
- Store-specific settings.
- Assign employees to stores.
- Store operating status.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/stores` |
| GET | `/api/v1/stores` |
| GET | `/api/v1/stores/:storeId` |
| PATCH | `/api/v1/stores/:storeId` |
| PATCH | `/api/v1/stores/:storeId/status` |
| GET | `/api/v1/stores/:storeId/settings` |
| PATCH | `/api/v1/stores/:storeId/settings` |
| GET | `/api/v1/stores/:storeId/employees` |
| POST | `/api/v1/stores/:storeId/employees` |
| DELETE | `/api/v1/stores/:storeId/employees/:employeeId` |

---

## Module 7 — Warehouse Management

### Functionalities

- Create warehouse.
- Update warehouse.
- List warehouses.
- Warehouse details.
- Central warehouse.
- Store warehouse.
- Fulfillment warehouse.
- Warehouse activation.
- Warehouse assignment to stores.
- Warehouse inventory overview.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/warehouses` |
| GET | `/api/v1/warehouses` |
| GET | `/api/v1/warehouses/:warehouseId` |
| PATCH | `/api/v1/warehouses/:warehouseId` |
| PATCH | `/api/v1/warehouses/:warehouseId/status` |
| GET | `/api/v1/warehouses/:warehouseId/inventory` |

---

## Module 8 — Employee Management

### Functionalities

- Create employee.
- Employee profile.
- Employee code.
- Employment details.
- Department.
- Designation.
- Employment status.
- Joining date.
- Termination.
- Assign employee to stores.
- Assign employee roles.
- Employee activity history.
- Employee access revocation.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/employees` |
| GET | `/api/v1/employees` |
| GET | `/api/v1/employees/:employeeId` |
| PATCH | `/api/v1/employees/:employeeId` |
| PATCH | `/api/v1/employees/:employeeId/status` |
| POST | `/api/v1/employees/:employeeId/terminate` |
| GET | `/api/v1/employees/:employeeId/activity` |

Employee records and User authentication identities must remain separate.

---

## Module 9 — Category Management

### Functionalities

- Create category.
- Update category.
- Delete or archive category.
- Parent-child categories.
- Nested categories.
- Category image.
- Category ordering.
- Category activation.
- Category tree.
- Category slug generation.
- Prevent circular parent relationships.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/categories` |
| GET | `/api/v1/categories` |
| GET | `/api/v1/categories/tree` |
| GET | `/api/v1/categories/:categoryId` |
| PATCH | `/api/v1/categories/:categoryId` |
| PATCH | `/api/v1/categories/:categoryId/status` |
| PATCH | `/api/v1/categories/reorder` |
| DELETE | `/api/v1/categories/:categoryId` |
| GET | `/api/v1/storefront/categories` |
| GET | `/api/v1/storefront/categories/:slug` |

---

## Module 10 — Brand Management

### Functionalities

- Create brand.
- Update brand.
- Brand logo.
- Brand description.
- Brand slug.
- Activate/deactivate brand.
- Brand search.
- Brand product listing.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/brands` |
| GET | `/api/v1/brands` |
| GET | `/api/v1/brands/:brandId` |
| PATCH | `/api/v1/brands/:brandId` |
| PATCH | `/api/v1/brands/:brandId/status` |
| DELETE | `/api/v1/brands/:brandId` |
| GET | `/api/v1/storefront/brands` |
| GET | `/api/v1/storefront/brands/:slug` |

---

## Module 11 — Product Attribute Management

### Functionalities

- Create reusable attributes.
- Update attributes.
- Delete or archive attributes.
- Attribute types.
- String attributes.
- Number attributes.
- Boolean attributes.
- Date attributes.
- Select options.
- Attribute validation.
- Attribute activation.

Examples:

- Fabric.
- Fit.
- Neck Style.
- Sleeve Length.
- Care Instructions.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/product-attributes` |
| GET | `/api/v1/product-attributes` |
| GET | `/api/v1/product-attributes/:attributeId` |
| PATCH | `/api/v1/product-attributes/:attributeId` |
| PATCH | `/api/v1/product-attributes/:attributeId/status` |
| DELETE | `/api/v1/product-attributes/:attributeId` |

---

## Module 12 — Product Management

### Functionalities

- Create product.
- Update product.
- Product details.
- Product description.
- Product slug.
- Product categories.
- Product brand.
- Product attributes.
- Product status.
- Draft products.
- Activate products.
- Archive products.
- Product search.
- Product filters.
- Product sorting.
- Product listing pagination.
- Product duplication.
- Product audit history.
- Product publishing.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/products` |
| GET | `/api/v1/products` |
| GET | `/api/v1/products/:productId` |
| PATCH | `/api/v1/products/:productId` |
| PATCH | `/api/v1/products/:productId/status` |
| POST | `/api/v1/products/:productId/duplicate` |
| POST | `/api/v1/products/:productId/archive` |
| GET | `/api/v1/products/:productId/history` |
| GET | `/api/v1/storefront/products` |
| GET | `/api/v1/storefront/products/:slug` |

### Product filters

- Search by product name.
- Search by SKU.
- Search by barcode.
- Filter by category.
- Filter by brand.
- Filter by status.
- Filter by size.
- Filter by color.
- Filter by price range.
- Filter by availability.
- Sort by name, date, price and popularity.

---

## Module 13 — Product Variant Management

### Functionalities

- Create variants.
- Update variants.
- Variant SKU.
- Variant barcode.
- Variant option values.
- Variant price.
- Compare-at price.
- Cost price.
- Variant weight.
- Variant dimensions.
- Variant images.
- Activate/deactivate variant.
- Retire variant.
- Variant combination validation.
- SKU uniqueness.
- Barcode uniqueness.
- Bulk variant creation.
- Bulk variant update.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/products/:productId/variants` |
| GET | `/api/v1/products/:productId/variants` |
| GET | `/api/v1/products/:productId/variants/:variantId` |
| PATCH | `/api/v1/products/:productId/variants/:variantId` |
| PATCH | `/api/v1/products/:productId/variants/:variantId/status` |
| POST | `/api/v1/products/:productId/variants/bulk` |
| PATCH | `/api/v1/products/:productId/variants/bulk` |
| POST | `/api/v1/products/:productId/variants/:variantId/retire` |
| GET | `/api/v1/variants/:variantId` |
| GET | `/api/v1/variants/lookup/sku/:sku` |
| GET | `/api/v1/variants/lookup/barcode/:barcode` |

Do not automatically generate every possible combination of product options. Create only combinations that are actually sellable.

---

## Module 14 — Product Media Management

### Functionalities

- Upload product images.
- Upload variant images.
- Image processing.
- Image resizing.
- Thumbnail generation.
- WebP conversion.
- Image ordering.
- Primary image selection.
- Alt text.
- Image replacement.
- Image deletion.
- Upload status.
- Failed upload cleanup.
- Orphaned storage cleanup.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/products/:productId/media` |
| GET | `/api/v1/products/:productId/media` |
| GET | `/api/v1/products/:productId/media/:mediaId` |
| PATCH | `/api/v1/products/:productId/media/:mediaId` |
| PATCH | `/api/v1/products/:productId/media/reorder` |
| PATCH | `/api/v1/products/:productId/media/:mediaId/primary` |
| DELETE | `/api/v1/products/:productId/media/:mediaId/primary` |
| DELETE | `/api/v1/products/:productId/media/:mediaId` |
| GET | `/api/v1/storefront/products/:slug/media` |

### Production requirements

- Validate file signatures, not just extensions.
- Enforce file size and image dimension limits.
- Strip unnecessary metadata.
- Keep files outside MongoDB.
- Use private storage for files that should not be public.
- Use cleanup jobs for failed uploads.
- Never expose internal storage keys in public responses.

---

## Module 15 — Product Import

### Functionalities

- CSV import.
- XLSX import.
- File validation.
- Header mapping.
- Import preview.
- Row-level validation.
- Product grouping.
- Duplicate SKU detection.
- Duplicate barcode detection.
- Create mode.
- Upsert mode.
- Partial imports.
- Import confirmation.
- BullMQ processing.
- Import progress.
- Import error report.
- Retry failed groups.
- Import cancellation.
- Worker crash recovery.
- Import history.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/products/imports` |
| GET | `/api/v1/products/imports` |
| GET | `/api/v1/products/imports/:importJobId` |
| GET | `/api/v1/products/imports/:importJobId/preview` |
| POST | `/api/v1/products/imports/:importJobId/confirm` |
| POST | `/api/v1/products/imports/:importJobId/cancel` |
| POST | `/api/v1/products/imports/:importJobId/retry` |
| GET | `/api/v1/products/imports/:importJobId/report` |
| GET | `/api/v1/products/imports/:importJobId/report/download` |
| DELETE | `/api/v1/products/imports/:importJobId` |

### Production requirements

- Private source-file storage.
- Maximum file size and row limits.
- ZIP bomb protection for XLSX.
- Formula handling and spreadsheet injection protection.
- Idempotent imports.
- Stable product identifiers.
- Unique database indexes.
- Transaction per product group.
- Bounded worker concurrency.
- Retry and recovery logic.
- Accurate import counters.

---

## Module 16 — Pricing Management

### Functionalities

- Base product variant pricing.
- Compare-at price.
- Cost price.
- Store-specific prices.
- Price lists.
- Scheduled price changes.
- Discounts.
- Promotional pricing.
- Price history.
- Tax-inclusive and tax-exclusive pricing.
- Customer-specific pricing (future).
- Currency handling.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/variants/:variantId/pricing` |
| PATCH | `/api/v1/variants/:variantId/pricing` |
| POST | `/api/v1/price-lists` |
| GET | `/api/v1/price-lists` |
| GET | `/api/v1/price-lists/:priceListId` |
| PATCH | `/api/v1/price-lists/:priceListId` |
| DELETE | `/api/v1/price-lists/:priceListId` |
| GET | `/api/v1/stores/:storeId/prices` |
| PUT | `/api/v1/stores/:storeId/prices/:variantId` |
| GET | `/api/v1/variants/:variantId/pricing/history` |

Use integer minor currency units for money. For INR, ₹799.00 = 79900 paise.

---

## Module 17 — Inventory Management

### Functionalities

- Inventory by variant and warehouse.
- On-hand quantity.
- Reserved quantity.
- Available quantity.
- Inventory adjustments.
- Stock receiving.
- Stock deduction.
- Stock reservation.
- Stock release.
- Stock movements.
- Low-stock alerts.
- Inventory history.
- Inventory reconciliation.
- Stocktake.
- Inventory valuation.
- Prevent overselling.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/inventory` |
| GET | `/api/v1/inventory/:variantId` |
| GET | `/api/v1/inventory/:variantId/warehouses` |
| GET | `/api/v1/warehouses/:warehouseId/inventory` |
| GET | `/api/v1/warehouses/:warehouseId/inventory/:variantId` |
| POST | `/api/v1/inventory/adjustments` |
| GET | `/api/v1/inventory/adjustments` |
| GET | `/api/v1/inventory/movements` |
| GET | `/api/v1/inventory/movements/:movementId` |
| POST | `/api/v1/inventory/stocktakes` |
| GET | `/api/v1/inventory/stocktakes` |
| GET | `/api/v1/inventory/stocktakes/:stocktakeId` |
| POST | `/api/v1/inventory/stocktakes/:stocktakeId/submit` |
| POST | `/api/v1/inventory/stocktakes/:stocktakeId/complete` |
| GET | `/api/v1/inventory/low-stock` |
| GET | `/api/v1/inventory/valuation` |

### Inventory invariant

`available = onHand - reserved`

Use atomic database operations and transactions where appropriate.

Every stock change must have a corresponding inventory movement record with a reason and reference.

---

## Module 18 — Inventory Transfer

### Functionalities

- Create transfer.
- Add transfer items.
- Source warehouse.
- Destination warehouse.
- Transfer approval.
- Dispatch.
- Receive.
- Partial receiving.
- Transfer cancellation.
- Transfer discrepancy.
- Transfer history.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/inventory/transfers` |
| GET | `/api/v1/inventory/transfers` |
| GET | `/api/v1/inventory/transfers/:transferId` |
| PATCH | `/api/v1/inventory/transfers/:transferId` |
| POST | `/api/v1/inventory/transfers/:transferId/approve` |
| POST | `/api/v1/inventory/transfers/:transferId/dispatch` |
| POST | `/api/v1/inventory/transfers/:transferId/receive` |
| POST | `/api/v1/inventory/transfers/:transferId/cancel` |
| GET | `/api/v1/inventory/transfers/:transferId/history` |

Use a transfer state machine. Never directly move stock between warehouses without recording dispatch and receiving movements.

---

## Module 19 — Supplier and Purchasing

### Functionalities

- Supplier management.
- Supplier contacts.
- Purchase orders.
- Purchase order items.
- Purchase approval.
- Goods receiving.
- Partial receiving.
- Supplier invoices.
- Purchase history.
- Purchase returns.
- Supplier balances (future accounting integration).

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/suppliers` |
| GET | `/api/v1/suppliers` |
| GET | `/api/v1/suppliers/:supplierId` |
| PATCH | `/api/v1/suppliers/:supplierId` |
| DELETE | `/api/v1/suppliers/:supplierId` |
| POST | `/api/v1/purchase-orders` |
| GET | `/api/v1/purchase-orders` |
| GET | `/api/v1/purchase-orders/:purchaseOrderId` |
| PATCH | `/api/v1/purchase-orders/:purchaseOrderId` |
| POST | `/api/v1/purchase-orders/:purchaseOrderId/approve` |
| POST | `/api/v1/purchase-orders/:purchaseOrderId/receive` |
| POST | `/api/v1/purchase-orders/:purchaseOrderId/cancel` |
| GET | `/api/v1/purchase-orders/:purchaseOrderId/history` |

---

## Module 20 — Customer Management

### Functionalities

- Customer registration.
- Customer profile.
- Customer addresses.
- Customer contact details.
- Customer search.
- Customer purchase history.
- Customer order history.
- Customer status.
- Customer segmentation.
- Customer notes.
- Loyalty points (future).
- Guest checkout.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/customers` |
| POST | `/api/v1/customers` |
| GET | `/api/v1/customers/:customerId` |
| PATCH | `/api/v1/customers/:customerId` |
| PATCH | `/api/v1/customers/:customerId/status` |
| GET | `/api/v1/customers/:customerId/orders` |
| GET | `/api/v1/customers/:customerId/addresses` |
| POST | `/api/v1/customers/:customerId/addresses` |
| PATCH | `/api/v1/customers/:customerId/addresses/:addressId` |
| DELETE | `/api/v1/customers/:customerId/addresses/:addressId` |

---

## Module 21 — Shopping Cart

### Functionalities

- Add product variant.
- Remove cart item.
- Update quantity.
- Cart retrieval.
- Guest cart.
- Authenticated cart.
- Cart merging.
- Cart validation.
- Price revalidation.
- Inventory availability check.
- Cart expiration.
- Coupon application.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/cart` |
| POST | `/api/v1/cart/items` |
| PATCH | `/api/v1/cart/items/:itemId` |
| DELETE | `/api/v1/cart/items/:itemId` |
| DELETE | `/api/v1/cart` |
| POST | `/api/v1/cart/merge` |
| POST | `/api/v1/cart/validate` |
| POST | `/api/v1/cart/coupons` |
| DELETE | `/api/v1/cart/coupons/:couponCode` |

The cart is not the source of truth for checkout pricing or inventory.

---

## Module 22 — Wishlist

### Functionalities

- Create wishlist.
- Add item.
- Remove item.
- View wishlist.
- Multiple wishlists (future).
- Share wishlist (future).

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/wishlist` |
| POST | `/api/v1/wishlist/items` |
| DELETE | `/api/v1/wishlist/items/:itemId` |
| DELETE | `/api/v1/wishlist` |

---

## Module 23 — Coupon and Discount Management

### Functionalities

- Percentage discounts.
- Fixed discounts.
- Coupon codes.
- Minimum purchase amount.
- Maximum discount.
- Start and end dates.
- Usage limits.
- Per-customer limits.
- Product-specific discounts.
- Category-specific discounts.
- Store-specific promotions.
- Coupon validation.
- Coupon redemption.
- Discount stacking rules.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/discounts` |
| GET | `/api/v1/discounts` |
| GET | `/api/v1/discounts/:discountId` |
| PATCH | `/api/v1/discounts/:discountId` |
| DELETE | `/api/v1/discounts/:discountId` |
| POST | `/api/v1/coupons` |
| GET | `/api/v1/coupons` |
| GET | `/api/v1/coupons/:couponId` |
| PATCH | `/api/v1/coupons/:couponId` |
| DELETE | `/api/v1/coupons/:couponId` |
| POST | `/api/v1/coupons/validate` |

---

## Module 24 — Checkout

### Functionalities

- Cart validation.
- Address selection.
- Delivery method selection.
- Shipping calculation.
- Tax calculation.
- Discount calculation.
- Final price calculation.
- Inventory reservation.
- Checkout expiration.
- Idempotent checkout.
- Order creation.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/checkout/validate` |
| POST | `/api/v1/checkout/shipping-options` |
| POST | `/api/v1/checkout/estimate` |
| POST | `/api/v1/checkout` |
| GET | `/api/v1/checkout/:checkoutId` |
| POST | `/api/v1/checkout/:checkoutId/confirm` |
| POST | `/api/v1/checkout/:checkoutId/cancel` |

### Critical requirements

- Recalculate prices on the server.
- Revalidate stock.
- Reserve stock atomically.
- Calculate discounts and tax on the server.
- Use idempotency keys.
- Prevent duplicate checkout submissions.
- Do not call an external payment provider inside a MongoDB transaction.

---

## Module 25 — Order Management

### Functionalities

- Create order.
- Order number generation.
- Order details.
- Order items.
- Product snapshots.
- Variant snapshots.
- Price snapshots.
- Customer information snapshot.
- Order status.
- Order history.
- Order cancellation.
- Order confirmation.
- Order search.
- Order filtering.
- Order notes.
- Order timeline.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/orders` |
| GET | `/api/v1/orders` |
| GET | `/api/v1/orders/:orderId` |
| PATCH | `/api/v1/orders/:orderId` |
| POST | `/api/v1/orders/:orderId/confirm` |
| POST | `/api/v1/orders/:orderId/cancel` |
| GET | `/api/v1/orders/:orderId/history` |
| POST | `/api/v1/orders/:orderId/notes` |
| GET | `/api/v1/customers/me/orders` |
| GET | `/api/v1/customers/me/orders/:orderId` |

Order status must follow controlled transitions, not arbitrary updates.

---

## Module 26 — Payment Management

### Functionalities

- Razorpay integration.
- Stripe integration.
- Payment intent/order creation.
- Payment verification.
- Payment status.
- Payment success.
- Payment failure.
- Payment retries.
- Payment webhooks.
- Webhook signature verification.
- Duplicate webhook handling.
- Payment reconciliation.
- Payment refund.
- Payment transaction history.
- Multiple payment methods.
- Split payments for POS (where supported).

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/payments` |
| GET | `/api/v1/payments/:paymentId` |
| POST | `/api/v1/payments/:paymentId/verify` |
| POST | `/api/v1/payments/:paymentId/retry` |
| POST | `/api/v1/payments/webhooks/razorpay` |
| POST | `/api/v1/payments/webhooks/stripe` |
| GET | `/api/v1/orders/:orderId/payments` |
| GET | `/api/v1/payments/:paymentId/history` |

### Payment state machine

- pending
- processing
- succeeded
- failed
- cancelled
- partially_refunded
- refunded

### Production requirements

- Store provider references.
- Use idempotency.
- Verify webhook signatures.
- Process duplicate webhooks safely.
- Never trust client-side payment confirmation.
- Reconcile provider state when necessary.
- Use compensating actions when payment and order states diverge.

---

## Module 27 — Shipping and Delivery

### Functionalities

- Shipping methods.
- Shipping rates.
- Shipping addresses.
- Shipment creation.
- Shipment assignment.
- Tracking number.
- Courier integration.
- Shipment status.
- Delivery confirmation.
- Failed delivery.
- Return-to-origin.
- Shipping label generation.
- Delivery notifications.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/shipping/methods` |
| POST | `/api/v1/shipping/rates` |
| POST | `/api/v1/shipments` |
| GET | `/api/v1/shipments` |
| GET | `/api/v1/shipments/:shipmentId` |
| POST | `/api/v1/shipments/:shipmentId/dispatch` |
| POST | `/api/v1/shipments/:shipmentId/cancel` |
| GET | `/api/v1/shipments/:shipmentId/tracking` |
| POST | `/api/v1/shipping/webhooks/:provider` |

---

## Module 28 — Returns and Refunds

### Functionalities

- Return requests.
- Return reason.
- Return eligibility.
- Return approval.
- Return rejection.
- Return pickup.
- Return receiving.
- Product inspection.
- Restock decision.
- Exchange.
- Partial returns.
- Full returns.
- Refund initiation.
- Refund tracking.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/orders/:orderId/returns` |
| GET | `/api/v1/returns` |
| GET | `/api/v1/returns/:returnId` |
| POST | `/api/v1/returns/:returnId/approve` |
| POST | `/api/v1/returns/:returnId/reject` |
| POST | `/api/v1/returns/:returnId/receive` |
| POST | `/api/v1/returns/:returnId/inspect` |
| POST | `/api/v1/returns/:returnId/complete` |
| POST | `/api/v1/returns/:returnId/refund` |
| GET | `/api/v1/returns/:returnId/history` |
| GET | `/api/v1/refunds/:refundId` |

Do not automatically return items to sellable stock merely because a return was received. Inspection and restocking decisions are separate operations.

---

## Module 29 — Point of Sale (POS)

### Functionalities

- POS terminal registration.
- POS login.
- Cashier session.
- Product search.
- Barcode scanning.
- Variant selection.
- Add cart item.
- Update quantity.
- Remove item.
- Apply discounts.
- Customer selection.
- Cash payment.
- Card payment integration.
- UPI payment integration.
- Split payment.
- Receipt generation.
- Receipt printing.
- Sale completion.
- Sale cancellation.
- Refund.
- Cash drawer management.
- Cash opening balance.
- Cash closing balance.
- Cash reconciliation.
- POS shift reports.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/pos/terminals/register` |
| GET | `/api/v1/pos/terminals` |
| GET | `/api/v1/pos/terminals/:terminalId` |
| POST | `/api/v1/pos/shifts/open` |
| GET | `/api/v1/pos/shifts/current` |
| POST | `/api/v1/pos/shifts/:shiftId/close` |
| POST | `/api/v1/pos/sales` |
| GET | `/api/v1/pos/sales` |
| GET | `/api/v1/pos/sales/:saleId` |
| POST | `/api/v1/pos/sales/:saleId/complete` |
| POST | `/api/v1/pos/sales/:saleId/cancel` |
| POST | `/api/v1/pos/sales/:saleId/refund` |
| GET | `/api/v1/pos/sales/:saleId/receipt` |
| GET | `/api/v1/pos/shifts/:shiftId/summary` |
| POST | `/api/v1/pos/cash-movements` |
| GET | `/api/v1/pos/cash-movements` |

---

## Module 30 — Offline POS and Synchronization

### Functionalities

- IndexedDB storage.
- Local product catalog.
- Local pricing data.
- Local inventory snapshot.
- Offline cart.
- Offline cash sales.
- Unique client transaction ID.
- Device identification.
- Local transaction queue.
- Sync queue.
- Background synchronization.
- Conflict detection.
- Duplicate prevention.
- Sync retry.
- Failed sync queue.
- Conflict resolution.
- Device registration.
- Device revocation.
- Sync history.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/pos/devices/register` |
| GET | `/api/v1/pos/devices` |
| GET | `/api/v1/pos/devices/:deviceId` |
| POST | `/api/v1/pos/devices/:deviceId/revoke` |
| GET | `/api/v1/pos/offline/catalog` |
| GET | `/api/v1/pos/offline/sync-state` |
| POST | `/api/v1/pos/offline/sync` |
| GET | `/api/v1/pos/offline/sync/:syncId` |
| GET | `/api/v1/pos/offline/conflicts` |
| POST | `/api/v1/pos/offline/conflicts/:conflictId/resolve` |

### Important offline rules

- Use unique transaction IDs per device.
- Synchronize idempotently.
- Revalidate prices and stock on the server.
- Offline cash transactions can be recorded as cash received.
- Never treat an offline card or UPI transaction as paid without provider verification.
- Detect stale inventory and pricing.
- Preserve the original local transaction for audit purposes.
- Handle two devices selling the last available unit.

---

## Module 31 — Notifications

### Functionalities

- Email notifications.
- SMS notifications.
- Order confirmation.
- Payment confirmation.
- Shipping updates.
- Delivery updates.
- Password reset.
- Employee invitations.
- Low-stock alerts.
- Import completion.
- Import failure.
- In-app notifications.
- Notification preferences.
- Retry failed notifications.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/notifications` |
| GET | `/api/v1/notifications/:notificationId` |
| PATCH | `/api/v1/notifications/:notificationId/read` |
| POST | `/api/v1/notifications/read-all` |
| GET | `/api/v1/notifications/preferences` |
| PATCH | `/api/v1/notifications/preferences` |
| GET | `/api/v1/notifications/unread-count` |

---

## Module 32 — Reviews and Ratings

### Functionalities

- Product reviews.
- Star ratings.
- Review moderation.
- Verified purchase.
- Review images (optional).
- Review reporting.
- Review replies.
- Average rating calculation.

### Endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/v1/products/:productId/reviews` |
| GET | `/api/v1/products/:productId/reviews` |
| PATCH | `/api/v1/reviews/:reviewId` |
| DELETE | `/api/v1/reviews/:reviewId` |
| POST | `/api/v1/reviews/:reviewId/report` |
| GET | `/api/v1/admin/reviews` |
| PATCH | `/api/v1/admin/reviews/:reviewId/moderation` |

---

## Module 33 — Search

### Functionalities

- Product search.
- SKU search.
- Barcode search.
- Category search.
- Brand search.
- Search suggestions.
- Search history.
- Recent searches.
- Search analytics.
- Search ranking.
- Filtering.
- Sorting.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/search/products` |
| GET | `/api/v1/search/suggestions` |
| GET | `/api/v1/search/categories` |
| GET | `/api/v1/search/brands` |
| GET | `/api/v1/search/history` |
| DELETE | `/api/v1/search/history` |

Start with MongoDB indexes and appropriate queries. Consider a dedicated search engine only when actual search requirements justify it.

---

## Module 34 — Reporting and Analytics

### Functionalities

- Total sales.
- Daily sales.
- Monthly sales.
- Store-wise sales.
- Product-wise sales.
- Category-wise sales.
- Top-selling products.
- Low-stock report.
- Inventory valuation.
- Payment method report.
- Refund report.
- Return report.
- Employee sales report.
- POS shift report.
- Gross profit report.
- Export CSV.
- Export XLSX.
- Scheduled reports.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/reports/dashboard` |
| GET | `/api/v1/reports/sales` |
| GET | `/api/v1/reports/sales/daily` |
| GET | `/api/v1/reports/sales/monthly` |
| GET | `/api/v1/reports/stores` |
| GET | `/api/v1/reports/products` |
| GET | `/api/v1/reports/categories` |
| GET | `/api/v1/reports/inventory` |
| GET | `/api/v1/reports/inventory-valuation` |
| GET | `/api/v1/reports/payments` |
| GET | `/api/v1/reports/refunds` |
| GET | `/api/v1/reports/employees` |
| POST | `/api/v1/reports/export` |
| GET | `/api/v1/reports/exports/:exportId` |

Reports must respect organization and store permissions. Define whether each metric uses order date, payment date, shipment date, or refund date.

---

## Module 35 — Audit Logs

### Functionalities

- User activity tracking.
- Employee activity tracking.
- Product changes.
- Price changes.
- Inventory changes.
- Role changes.
- Store configuration changes.
- Order state changes.
- Payment state changes.
- Import history.
- Before/after values.
- IP address.
- User agent.
- Timestamp.
- Audit search.

### Endpoints

| Method | Endpoint |
|---|---|
| GET | `/api/v1/audit-logs` |
| GET | `/api/v1/audit-logs/:auditLogId` |
| GET | `/api/v1/users/:userId/audit-logs` |
| GET | `/api/v1/resources/:resourceType/:resourceId/audit-logs` |

Audit logs should be append-only for normal application users.

---

## Module 36 — Real-Time Updates

### Functionalities

- Inventory updates.
- Order updates.
- POS updates.
- Import progress.
- Shipment updates.
- Notification events.
- Store dashboard updates.
- Authenticated Socket.IO connections.
- Room-level authorization.
- Connection recovery.

### Suggested Socket.IO events

**Server to client:**

- `inventory.updated`
- `order.created`
- `order.updated`
- `pos.sale.completed`
- `import.progress`
- `import.completed`
- `import.failed`
- `notification.created`
- `shipment.updated`

**Client to server:**

- `store.subscribe`
- `store.unsubscribe`
- `order.subscribe`
- `order.unsubscribe`

Use REST APIs as the source of truth. Socket.IO should deliver updates, not replace database operations.

---

## Module 37 — Background Jobs

### Functionalities

- Product import.
- Product image processing.
- Media cleanup.
- Payment reconciliation.
- Order expiration.
- Inventory reservation expiration.
- Notification delivery.
- Report generation.
- CSV exports.
- Search indexing.
- Outbox publishing.
- Failed job recovery.
- Scheduled tasks.

### Suggested queues

| Queue | Purpose |
|---|---|
| `product-import-queue` | Product imports |
| `media-processing-queue` | Image processing |
| `media-cleanup-queue` | File cleanup |
| `payment-queue` | Payment reconciliation |
| `notification-queue` | Email and SMS |
| `report-queue` | Report generation |
| `outbox-queue` | Event publishing |
| `search-index-queue` | Search indexing |

### Production requirements

- Idempotent jobs.
- Retry and exponential backoff.
- Dead-letter handling.
- Queue monitoring.
- Job progress.
- Worker concurrency limits.
- Graceful shutdown.
- Stalled job recovery.
- Outbox pattern for durable event publication.

---

## Module 38 — Storefront

### Pages to build

**Public pages**

- Home page.
- Product listing.
- Product details.
- Category page.
- Brand page.
- Search results.
- Cart.
- Checkout.
- Login.
- Registration.
- Forgot password.
- Account profile.
- Address management.
- Customer order history.
- Order details.
- Order tracking.
- Wishlist.
- Returns.
- Product reviews.

### Frontend requirements

- Responsive design.
- SEO metadata.
- Product structured data.
- Image optimization.
- Pagination.
- Filtering.
- Sorting.
- Loading states.
- Empty states.
- Error states.
- Accessible forms.
- Server-side rendering where useful.
- Caching and revalidation.
- Secure cookie-based authentication.

---

## Module 39 — Admin Dashboard

### Pages to build

- Dashboard.
- Organization settings.
- Store management.
- Warehouse management.
- Employee management.
- User management.
- Role management.
- Permissions.
- Category management.
- Brand management.
- Attribute management.
- Product management.
- Variant management.
- Media management.
- Product import.
- Inventory overview.
- Inventory adjustments.
- Stocktakes.
- Inventory transfers.
- Suppliers.
- Purchase orders.
- Orders.
- Payments.
- Returns.
- Refunds.
- Customers.
- Discounts.
- Coupons.
- Shipping.
- Reports.
- Notifications.
- Audit logs.

### Frontend requirements

- Role-based navigation.
- Permission-based action controls.
- Data tables.
- Server-side pagination.
- Search and filtering.
- Bulk actions.
- Form validation.
- Confirmation dialogs.
- Optimistic updates only where safe.
- Consistent loading and error handling.

---

# 5. MongoDB Collection Inventory

Plan these collections before implementation.

| Collection | Purpose |
|---|---|
| organizations | Organization details |
| users | Authentication identities |
| roles | Role definitions |
| roleAssignments | User permissions and scopes |
| refreshSessions | Refresh sessions |
| employees | Employee records |
| stores | Store details |
| warehouses | Warehouse details |
| categories | Product categories |
| brands | Brands |
| productAttributes | Reusable product attributes |
| products | Product catalog |
| productVariants | Sellable variants |
| productMedia | Product and variant media |
| productImportJobs | Import jobs |
| productImportRows | Imported spreadsheet rows |
| productImportGroups | Product-level import groups |
| productImportIdempotency | Import idempotency |
| inventory | Current inventory balances |
| inventoryMovements | Append-only stock history |
| inventoryReservations | Reserved stock |
| inventoryTransfers | Warehouse transfers |
| stocktakes | Inventory counts |
| stocktakeItems | Stocktake line items |
| suppliers | Suppliers |
| purchaseOrders | Purchase orders |
| purchaseOrderItems | Purchase items |
| customers | Customer profiles |
| customerAddresses | Customer addresses, if separate storage is needed |
| carts | Shopping carts |
| wishlists | Wishlists |
| coupons | Coupon definitions |
| discounts | Discount definitions |
| orders | Customer orders |
| orderItems | Order line items, embedded or separate based on query patterns |
| payments | Payment records |
| paymentEvents | Provider webhook events |
| refunds | Refund records |
| shipments | Shipment records |
| returns | Return requests |
| returnItems | Returned order items |
| posTerminals | POS terminals |
| posShifts | Cashier shifts |
| posSales | POS transactions |
| posDevices | Offline POS devices |
| posSyncRecords | Offline synchronization records |
| notifications | User notifications |
| reviews | Product reviews |
| auditLogs | Audit history |
| outboxEvents | Transactional outbox |
| reportExports | Export jobs |
| idempotencyRecords | API idempotency |
| storePrices | Store-specific prices, when introduced |

This is a planning inventory, not a requirement to create every collection immediately. Some records may be embedded where their lifecycle and access patterns make embedding preferable.

## 5.1 Database design requirements

For every collection, document:

1. Fields.
2. Data types.
3. Required fields.
4. Default values.
5. Relationships.
6. Ownership.
7. Unique constraints.
8. Compound indexes.
9. Query patterns.
10. Validation rules.
11. Lifecycle.
12. Retention requirements.

### Indexing rules

- Index frequently queried fields.
- Use compound indexes that match actual query patterns.
- Use unique indexes for business identifiers.
- Use partial indexes for optional unique values.
- Understand multikey indexes for arrays.
- Avoid creating indexes without a query requirement.
- Test using `explain("executionStats")`.
- Review index size and write overhead.

---

# 6. Important Business Workflows

Build these complete workflows, not just individual CRUD endpoints.

## Workflow A — Product creation

1. Admin creates a product.
2. Assign category.
3. Assign brand.
4. Add attributes.
5. Define variant options.
6. Create sellable variants.
7. Assign SKU and barcode.
8. Set prices.
9. Upload product media.
10. Preview the product.
11. Activate the product.
12. Make it available on the storefront.

## Workflow B — Inventory receiving

1. Create purchase order.
2. Add variants and quantities.
3. Approve purchase order.
4. Receive goods.
5. Validate received quantities.
6. Increase warehouse stock.
7. Create inventory movements.
8. Update purchase order status.
9. Generate stock reports.

## Workflow C — Online purchase

1. Customer adds variant to cart.
2. Customer proceeds to checkout.
3. Server validates price and inventory.
4. Server reserves stock.
5. Server calculates tax and shipping.
6. Order is created.
7. Payment provider is initialized.
8. Payment webhook is verified.
9. Order is confirmed.
10. Reservation is committed to sold stock.
11. Shipment is created.
12. Customer receives notifications.

## Workflow D — POS sale

1. Cashier logs in.
2. Opens POS shift.
3. Scans barcode.
4. System retrieves variant.
5. Adds variant to cart.
6. Calculates discount and tax.
7. Customer makes payment.
8. Server records sale.
9. Inventory is deducted.
10. Receipt is generated.
11. Shift report is updated.

## Workflow E — Offline POS sale

1. POS device loads a catalog snapshot.
2. Device loses connectivity.
3. Cashier records a cash sale.
4. Local transaction gets a unique ID.
5. Transaction is saved in IndexedDB.
6. Connectivity returns.
7. Device submits transaction to sync API.
8. Server verifies device and transaction.
9. Server detects duplicate requests.
10. Server revalidates stock and pricing.
11. Server accepts, rejects or flags a conflict.
12. Device receives synchronization result.

## Workflow F — Product import

1. Admin uploads spreadsheet.
2. System validates file.
3. Parser reads rows.
4. Headers are mapped.
5. Rows are normalized.
6. Rows are grouped by product key.
7. Duplicate and business validation runs.
8. Admin previews results.
9. Admin confirms import.
10. Outbox event is created.
11. Publisher enqueues BullMQ job.
12. Worker claims product groups.
13. Each product group is processed transactionally.
14. Import report is updated.
15. Admin downloads error report.

---

# 7. Production Engineering Requirements

These are mandatory areas of learning, not optional finishing touches.

## 7.1 Security

- Authentication and authorization.
- RBAC and resource-level permissions.
- Organization isolation.
- Store scope enforcement.
- CSRF protection.
- XSS prevention.
- NoSQL injection protection.
- Input validation.
- Rate limiting.
- Secure file uploads.
- Password security.
- Refresh token rotation.
- Webhook signature verification.
- Secrets management.
- Audit logging.
- Dependency security.

## 7.2 Reliability

- Database transactions.
- Idempotency.
- Outbox pattern.
- Retry handling.
- Compensating actions.
- State machines.
- Worker recovery.
- Graceful shutdown.
- Health checks.
- Backup and restore.
- Data reconciliation.
- Dead-letter queues.

## 7.3 Performance

- Database indexes.
- Pagination.
- Efficient aggregation.
- Avoid N+1 queries.
- Redis caching.
- Cache invalidation.
- Query optimization.
- Image optimization.
- Background processing.
- Connection pooling.
- Load testing.

## 7.4 Observability

- Structured logs.
- Request IDs.
- Error tracking.
- Performance metrics.
- Worker metrics.
- Queue monitoring.
- Database monitoring.
- API latency.
- Failed payment monitoring.
- Inventory mismatch alerts.

## 7.5 API design

- Consistent response format.
- Consistent error format.
- Request validation.
- Response DTOs.
- API versioning.
- Pagination.
- Filtering.
- Sorting.
- Idempotency keys.
- OpenAPI documentation.
- Proper HTTP status codes.

---

# 8. Testing Strategy

Every module must have tests.

## Unit tests

Test:

- Business calculations.
- Validation.
- Permission policies.
- State transitions.
- Pricing.
- Tax.
- Discount calculation.
- Inventory calculations.
- Idempotency rules.

## Integration tests

Test:

- MongoDB repositories.
- Database transactions.
- Authentication middleware.
- RBAC.
- API validation.
- Payment state transitions.
- Inventory operations.
- Import processing.
- Outbox publishing.

## End-to-end tests

Test complete workflows:

- Registration and login.
- Product creation.
- Product import.
- Checkout.
- Payment.
- Order fulfillment.
- Return and refund.
- POS sale.
- Offline POS synchronization.

## Load tests

Test:

- Product listing.
- Product search.
- Checkout.
- Inventory deduction.
- POS sales.
- Import processing.
- Concurrent requests.
- Concurrent stock reservations.

Do not choose performance targets arbitrarily. Define them based on expected traffic, hardware, and business requirements, then measure them using k6.

---

# 9. Development Roadmap

Use the following order to build the project.

| Phase | Module | Priority |
|---|---|---|
| 1 | Project infrastructure | Critical |
| 2 | Database foundation | Critical |
| 3 | Authentication | Critical |
| 4 | RBAC | Critical |
| 5 | Organization management | Critical |
| 6 | Store management | Critical |
| 7 | Warehouse management | High |
| 8 | Employee management | High |
| 9 | Category and brand management | High |
| 10 | Product attributes | High |
| 11 | Product management | Critical |
| 12 | Product variants | Critical |
| 13 | Product media | High |
| 14 | Product import | High |
| 15 | Pricing management | Critical |
| 16 | Inventory management | Critical |
| 17 | Inventory transfers | High |
| 18 | Supplier and purchasing | High |
| 19 | Customer management | High |
| 20 | Shopping cart | Critical |
| 21 | Wishlist | Medium |
| 22 | Coupons and discounts | High |
| 23 | Checkout | Critical |
| 24 | Order management | Critical |
| 25 | Payment management | Critical |
| 26 | Shipping | High |
| 27 | Returns and refunds | High |
| 28 | POS | Critical |
| 29 | Offline POS | High |
| 30 | Notifications | High |
| 31 | Reviews and ratings | Medium |
| 32 | Search | High |
| 33 | Reporting and analytics | High |
| 34 | Audit logs | High |
| 35 | Real-time updates | Medium |
| 36 | Background jobs | Critical |
| 37 | Storefront | Critical |
| 38 | Admin dashboard | Critical |
| 39 | Production deployment | Critical |

The roadmap is dependency-driven. Some infrastructure, database and worker work will be developed alongside the relevant modules rather than completed only once.

---

# 10. Documentation You Must Maintain

Create these documents as you build.

```text
docs/
│
├── architecture/
│   ├── system-architecture.md
│   ├── backend-architecture.md
│   ├── frontend-architecture.md
│   ├── worker-architecture.md
│   └── infrastructure.md
│
├── database/
│   ├── database-overview.md
│   ├── collection-design.md
│   ├── relationships.md
│   ├── indexes.md
│   └── transactions.md
│
├── api/
│   ├── api-conventions.md
│   ├── authentication.md
│   ├── authorization.md
│   └── openapi.yaml
│
├── workflows/
│   ├── checkout.md
│   ├── payments.md
│   ├── inventory.md
│   ├── pos.md
│   └── offline-sync.md
│
├── decisions/
│   └── architecture-decision-records/
│
└── checkpoints/
    ├── project-progress.md
    ├── backend-progress.md
    ├── frontend-progress.md
    ├── database-progress.md
    └── testing-progress.md
```

For every major architecture decision, record:

- Problem.
- Options considered.
- Decision.
- Reason.
- Tradeoffs.
- Future migration considerations.

---

# 11. Definition of Done

A module is not complete just because its CRUD endpoints work.

Every module should satisfy the following checklist:

- [ ] Database schema designed.
- [ ] Relationships documented.
- [ ] Indexes designed and tested.
- [ ] Request validators implemented.
- [ ] DTOs defined.
- [ ] Repository layer implemented.
- [ ] Business services implemented.
- [ ] Controllers implemented.
- [ ] Routes implemented.
- [ ] Authentication applied.
- [ ] Permissions applied.
- [ ] Organization/store scope enforced.
- [ ] Error handling implemented.
- [ ] Audit requirements addressed.
- [ ] Unit tests written.
- [ ] Integration tests written.
- [ ] API documentation updated.
- [ ] Frontend implemented.
- [ ] Loading and error states implemented.
- [ ] Performance reviewed.
- [ ] Security reviewed.
- [ ] Complete workflow tested.

Only mark a module **Completed** after its relevant functionality and tests pass.

---

# 12. Project Progress Tracking

Use these statuses:

- Not Started
- In Progress
- Testing
- Completed
- Blocked

For each module, track:

| Field | Description |
|---|---|
| Module | Module name |
| Current step | Current implementation task |
| Backend | API progress |
| Frontend | UI progress |
| Database | Schema progress |
| Tests | Testing progress |
| Documentation | Documentation progress |
| Status | Overall status |
| Remaining work | Incomplete features |
| Blockers | Known issues |

Do not mark a module completed merely because the implementation code has been written.

---

# 13. Recommended Learning Objectives

CommerceOS should teach you practical engineering skills in the following areas.

### JavaScript and TypeScript

- Async/await.
- Promises.
- Event loop.
- Closures.
- Generics.
- Utility types.
- Type narrowing.
- Discriminated unions.
- Error handling.
- Module boundaries.

### Node.js and Express

- Request lifecycle.
- Middleware.
- Error handling.
- Async execution.
- Streams.
- File uploads.
- Authentication.
- API design.
- Rate limiting.
- Background processing.

### MongoDB and Mongoose

- Schema design.
- Embedding vs referencing.
- Compound indexes.
- Unique indexes.
- Partial indexes.
- Multikey indexes.
- Aggregation pipelines.
- Transactions.
- Atomic updates.
- Optimistic concurrency.
- Query optimization.
- Data migrations.

### Redis

- Caching.
- TTL.
- Atomic operations.
- Distributed locks.
- Pub/Sub.
- Streams.
- Rate limiting.
- Cache invalidation.
- Redis data structures.

### System design

- Modular monolith.
- Idempotency.
- Outbox pattern.
- Event-driven architecture.
- State machines.
- Distributed failure handling.
- Eventual consistency.
- Retry strategies.
- Database transactions.
- Horizontal scaling.

### Frontend

- Next.js App Router.
- Server and Client Components.
- Server-side rendering.
- Data fetching.
- Zustand.
- TanStack Query.
- Form validation.
- Authentication.
- Route protection.
- IndexedDB.
- Offline synchronization.

---

# 14. Final Project Goal

The final goal is not simply to build an e-commerce website.

The goal is to independently design, implement, test, deploy and maintain a production-oriented retail platform.

By completing CommerceOS, you should be able to explain and implement:

1. How a real commerce backend is structured.
2. How to design complex MongoDB relationships.
3. How to build secure authentication and scoped RBAC.
4. How to manage thousands of products and variants.
5. How to prevent inventory overselling.
6. How to process payments safely.
7. How to handle asynchronous jobs.
8. How to implement POS and offline synchronization.
9. How to manage concurrent database operations.
10. How to test and monitor a production application.
11. How to deploy and operate a full-stack application.

**Development principle:** Understand the problem, design the database, define the API contract, implement the backend, build the frontend, test the complete workflow, and document what you learned.

Do not skip database design or business logic just to finish endpoints faster.

CommerceOS should be your practical engineering project, not just a collection of CRUD APIs.
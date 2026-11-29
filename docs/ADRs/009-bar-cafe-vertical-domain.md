# ADR 009: Bar & Café Vertical Domain Integration

**Status:** Accepted  
**Date:** 2026-11-23  
**Authors:** Victor Tamayo, Daniel Buitrago

---

## Context

The multi-tenant SaaS core seed (`bares-company`) was built as a generic foundation. This ADR documents the decision to adapt and extend the seed for the **Bar & Café vertical**, migrating all previously existing business logic from a single-company prototype into the multi-tenant architecture.

The original single-company project (Café y Bar) had the following business modules:
- Menu / Carta management
- Orders management (table-side orders with status lifecycle)
- Table occupancy map
- Inventory / Stock control
- Cash register / POS (point of sale, shift closing)
- Sales reports and statistics
- Public QR digital menu (no login required)
- Table reservations

## Decision

We will implement all Bar & Café business modules as **tenant-scoped Firestore root-level collections**, strictly following the existing architectural constraints:

1. **All Firestore collections are root-level** (not subcollections).
2. **All queries include `.where('companyId', '==', currentUser.companyId)`** except for superadmin.
3. **All new features use `useTenantCollection` hook** as the data layer abstraction wherever possible.
4. **Role-Based Access**: The existing three roles (`superadmin`, `admin`, `user`) are retained. No new roles are introduced (YAGNI). Role-to-capability mapping is handled at the view/component level using `RequireRole`.
5. **Public QR Menu** is the only exception — it uses a **public, unauthenticated Firestore read** to a filtered collection using a `companyId` URL parameter, not the auth context.
6. **No Cloud Functions, no backend** — all logic remains client-side.

## Firestore Collections Added

| Collection | Purpose | Tenant Scoped |
|---|---|---|
| `/menu_categories` | Product categories per company | ✅ |
| `/menu_items` | Products/dishes with price, image, availability | ✅ |
| `/tables` | Physical tables with status (free/occupied/reserved) | ✅ |
| `/orders` | Active and historical orders per table | ✅ |
| `/order_items` | Line items within an order | ✅ |
| `/inventory_items` | Stock items (ingredients, supplies) | ✅ |
| `/cash_sessions` | POS shift sessions (open/close, totals) | ✅ |
| `/reservations` | Table reservations with date/time/guest info | ✅ |

## Role Capability Matrix

| Capability | superadmin | admin | user (employee) |
|---|---|---|---|
| Manage menu categories & items | ✅ | ✅ | ❌ |
| View menu | ✅ | ✅ | ✅ |
| Manage tables | ✅ | ✅ | ❌ |
| Take orders / update table status | ✅ | ✅ | ✅ |
| View orders | ✅ | ✅ | ✅ |
| Manage inventory | ✅ | ✅ | ❌ |
| Open/close cash session | ✅ | ✅ | ✅ |
| View reports | ✅ | ✅ | ❌ |
| Manage reservations | ✅ | ✅ | ✅ |
| Public QR menu | 🌐 | 🌐 | 🌐 |

## Consequences

- **Positive:** Full bar/café operational capability within the multi-tenant framework. Each company (bar/café tenant) has fully isolated data.
- **Positive:** All new modules reuse existing UI components (Button, Card, Modal, Badge, Input, Spinner), hooks, and service patterns.
- **Neutral:** Firestore indexes will need to be created for composite queries (e.g., `companyId + status`).
- **Negative (Accepted Risk):** The public QR menu reads Firestore directly from the browser without authentication. Firestore rules must permit public read of `menu_items` and `menu_categories` by `companyId` only.

## References

- [ADR 001](./001-stack-and-architecture.md) — Stack & Architecture
- [ADR 002](./002-backend-and-tenancy.md) — Backend & Tenancy
- [ADR 003](./003-security-and-rbac.md) — Security & RBAC
- [ADR 006](./006-deferred-security-rules.md) — Deferred Security Rules

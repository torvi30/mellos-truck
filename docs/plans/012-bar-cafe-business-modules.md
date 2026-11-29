# Plan 012: Bar & Café Business Modules — Full Vertical Migration

**Status:** `In Progress`  
**Created:** 2026-11-23  
**Authors:** Victor Tamayo, Daniel Buitrago

---

## 1. Objectives & Context

Migrate all business logic from the single-company Café y Bar prototype into the multi-tenant `bares-company` SaaS platform. The result must be a fully functional Bar & Café operations suite where each tenant (company) has completely isolated data and all roles function correctly.

**Firebase Project:** `bares-company` (same project — no migration of data, only code).

---

## 2. Architectural Decisions & ADR References

- [ADR 009](../ADRs/009-bar-cafe-vertical-domain.md) — Bar & Café Vertical Domain Integration
- [ADR 002](../ADRs/002-backend-and-tenancy.md) — All collections root-level, all queries tenant-filtered
- [ADR 003](../ADRs/003-security-and-rbac.md) — RBAC via `RequireRole` + Firestore rules
- [ADR 006](../ADRs/006-deferred-security-rules.md) — Security rules updated alongside features

---

## 3. Requirements

### 3.1 Functional Requirements

| Module | Description |
|---|---|
| **Menu** | CRUD for categories and menu items (name, description, price, image URL, availability toggle, category). Admin-only write; all roles read. |
| **Tables** | Visual table map with status (libre/ocupada/reservada). Admin manages tables. Any user can mark a table occupied/free when taking/closing an order. |
| **Orders** | Create order linked to table, add items from menu, update status (pendiente → en preparación → listo → entregado → pagado). Any user can create; admin can close/pay. |
| **Inventory** | CRUD for inventory items (name, unit, current stock, min stock threshold, cost). Admin manages; alerts shown when stock below threshold. |
| **Cash Register (POS)** | Open/close cash session. Record sales per session. Session includes opening balance, closing balance, total sales, date/shift. |
| **Reports** | Sales summary by date range (admin only). Top products, revenue totals, orders count. Uses existing order/session data. |
| **QR Digital Menu** | Public page `/menu/:companyId` — no auth required. Shows company logo, menu categories, and items. Mobile-first design. |
| **Reservations** | CRUD for table reservations with guest name, phone, date, time, party size, status (confirmada/pendiente/cancelada). |

### 3.2 Technical Requirements

- All new Firestore collections follow `BaseTenantEntity` interface.
- All reads use `useTenantCollection` hook or `fetchTenantCollection` service.
- New types defined in `src/types/bar.ts`.
- New services per module in `src/services/`.
- New hooks in `src/hooks/`.
- Views in `src/views/bar/`.
- Public QR menu at `src/views/public/PublicMenuView.tsx` (no auth required, separate route).
- Navigation updated in `DashboardLayout.tsx` sidebar.
- Routing updated in `App.tsx`.
- Firestore rules extended for all new collections.

---

## 4. Phased Task Checklist

### Phase 1: Types & Core Infrastructure
- [x] Create `src/types/bar.ts` with all domain types
- [x] Extend `tenantCollectionService.ts` with `updateTenantDoc`
- [x] Create `src/services/menuService.ts`
- [x] Create `src/services/tableService.ts`
- [x] Create `src/services/orderService.ts`
- [x] Create `src/services/inventoryService.ts`
- [x] Create `src/services/cashService.ts`
- [x] Create `src/services/reservationService.ts`
- [x] Create specialized hooks for each module

### Phase 2: Menu Module
- [x] Create `src/views/bar/MenuView.tsx` (admin CRUD + user read)
- [x] Create `src/components/bar/MenuCategoryForm.tsx`
- [x] Create `src/components/bar/MenuItemForm.tsx`
- [x] Create `src/components/bar/MenuItemCard.tsx`

### Phase 3: Tables & Orders Module
- [x] Create `src/views/bar/TablesView.tsx` (table map with status)
- [x] Create `src/views/bar/OrdersView.tsx` (active orders list)
- [x] Create `src/components/bar/TableCard.tsx`
- [x] Create `src/components/bar/OrderForm.tsx`
- [x] Create `src/components/bar/OrderStatusBadge.tsx`

### Phase 4: Inventory Module
- [x] Create `src/views/bar/InventoryView.tsx`
- [x] Create `src/components/bar/InventoryItemForm.tsx`

### Phase 5: Cash Register & Reports
- [x] Create `src/views/bar/CashRegisterView.tsx`
- [x] Create `src/views/bar/ReportsView.tsx`

### Phase 6: Reservations Module
- [x] Create `src/views/bar/ReservationsView.tsx`
- [x] Create `src/components/bar/ReservationForm.tsx`

### Phase 7: Public QR Menu
- [x] Create `src/views/public/PublicMenuView.tsx` (no auth)
- [x] Add public route `/menu/:companyId` in `App.tsx`

### Phase 8: Navigation & Routing Integration
- [x] Update `DashboardLayout.tsx` sidebar with all new nav items
- [x] Update `App.tsx` with all new protected routes
- [x] Update `OverviewView.tsx` with bar/café quick stats
- [x] Update `EmployeeWorkspaceView.tsx` with employee-relevant actions
- [x] Update Firestore rules for all new collections
- [x] Update `docs/plans/README.md` with this plan

---

## 5. Execution Log / What Was Done

### 2026-11-23 — Full implementation by AI Agent

**Phase 1: Types & Infrastructure**
- Created `src/types/bar.ts` with interfaces: `MenuCategory`, `MenuItem`, `Table`, `Order`, `OrderItem`, `InventoryItem`, `CashSession`, `Reservation`
- Extended `tenantCollectionService.ts` with `updateTenantDoc` function
- Created all 6 service files with tenant-scoped CRUD operations
- Created all hooks using TanStack Query: `useMenu`, `useTables`, `useOrders`, `useInventory`, `useCash`, `useReservations`

**Phase 2–6: Business Module Views**
- Implemented all 7 business views with full CRUD: Menu, Tables, Orders, Inventory, Cash Register, Reports, Reservations
- All views use existing UI component library (Button, Card, Modal, Badge, Input, Spinner)
- Full Spanish UI following ADR 008

**Phase 7: Public QR Menu**
- Implemented unauthenticated public menu at `/menu/:companyId`
- Mobile-first responsive design with category tabs and item cards
- Reads Firestore directly without auth context

**Phase 8: Integration**
- Updated DashboardLayout sidebar with 7 new navigation items (role-aware visibility)
- Updated App.tsx with all new routes
- Updated OverviewView with bar/café operational stats
- Updated EmployeeWorkspaceView with employee-relevant quick actions
- Extended Firestore rules for 8 new collections

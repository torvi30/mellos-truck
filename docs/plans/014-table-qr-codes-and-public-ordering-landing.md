# Plan 014: Table QR Codes Generation & Public Digital Menu Landing with Table Ordering

## 1. Objectives & Context
- Implement an in-app Table QR Code generator modal accessible from `OrdersView` (and `TablesView`) allowing bar/restaurant staff to preview, copy links, and batch print table QR cards.
- Transform the public digital menu view (`/menu/:companyId`) into a complete customer-facing landing page inspired by `auth-foundation`:
  - Detects physical table number via URL query parameters (`?mesa=X` or `?table=X`).
  - Displays business branding and table indicator badge (`🍽️ Mesa #X`).
  - Provides category navigation and rich product cards with Cloudinary/default images.
  - Implements an interactive cart drawer with quantity management and order summary.
  - Enables direct table checkout submitting new orders into the `/orders` collection in Cloud Firestore scoped to `companyId`.
  - Offers a WhatsApp order confirmation link.

---

## 2. Architectural Decisions & ADR References
- **[ADR 002: Backend and Tenancy](../ADRs/002-backend-and-tenancy.md):** Every public order document must contain `companyId` for complete tenant isolation.
- **[ADR 007: Git Co-Authorship Convention](../ADRs/007-git-coauthorship-convention.md):** Mandatory Git trailer for all commits.
- **[ADR 008: Spanish User-Facing UI](../ADRs/008-spanish-user-facing-ui.md):** All public storefront and modal labels must be in natural, professional Spanish.
- **[ADR 009: Bar & Café Vertical Domain](../ADRs/009-bar-cafe-vertical-domain.md):** Table and order business models.
- **[ADR 010: Product Catalog & Cloudinary](../ADRs/010-product-catalog-and-cloudinary-integration.md):** Product images with `DEFAULT_PRODUCT_IMAGE` fallback.
- **[ADR 011: Table QR Codes & Public Ordering Landing](../ADRs/011-table-qr-codes-and-public-ordering-landing.md):** Design and integration specification for table QR generation and the public order landing.

---

## 3. Requirements

### Functional Requirements
1. **QR Generator Modal:**
   - In `OrdersView.tsx`, provide a `QR de Mesas` button in the header toolbar next to "Actualizar" and "+ Nuevo Pedido".
   - Allow setting total tables in the establishment (defaulting to the registered tables count or 10).
   - Allow selecting a specific table to preview its QR card.
   - Display a preview card with restaurant name, "🍽️ Mesa #X", QR code image, table URL, copy link button, and external link button.
   - Provide "Imprimir todas (X mesas)" button that opens a print layout with all table cards formatted for cutting.
2. **Public Menu & Ordering Landing:**
   - URL route: `/menu/:companyId?mesa=X`.
   - Read query param `mesa` or `table`.
   - Show header with company logo or initials, company name, and active table badge (`🍽️ Mesa #X`).
   - Category filter pills ("Todo", followed by active categories).
   - Product cards with photo, name, description, price formatted in Colombian Pesos (`$`), and "+ Agregar" button.
   - Floating cart bar at bottom showing item count and total.
   - Slide-out Cart Drawer with item list, quantity buttons (+ / -), trash button, subtotal, and total.
   - Checkout form: customer name, optional phone, notes for the kitchen/bar, payment method selection (Efectivo, Transferencia, Tarjeta).
   - "Enviar Pedido" button: writes to Firestore `/orders` with `companyId`, `tableNumber`, `status: 'pendiente'`, `items`, `total`, `customerName`, etc.
   - Post-order success screen with order reference and "Enviar copia por WhatsApp" link.

---

## 4. Phased Task Checklist

### Phase 1: Planning & Architecture (Commit Before Implementation)
- [x] Draft ADR 011: Table QR Code Generation & Public Digital Menu Landing
- [x] Draft Plan 014 and update `docs/plans/README.md`
- [x] Commit ADR 011 and Plan 014 to Git with ADR 007 co-author

### Phase 2: Domain & Service Support
- [x] Extend `Order` type in `src/types/bar.ts` with `customerName`, `customerPhone`, `paymentMethod`, and `origin`
- [x] Add `createPublicOrder` function in `src/services/orderService.ts` for tenant-scoped public order creation

### Phase 3: Table QR Generator Modal Component
- [x] Create `src/components/bar/TableQRGeneratorModal.tsx` matching `auth-foundation` design
- [x] Implement QR URL generation (`${origin}/menu/${companyId}?mesa=${num}`)
- [x] Implement one-click link copy and new-tab test link
- [x] Implement printable stylesheet and HTML generator for all table cards

### Phase 4: Integration in Orders View
- [x] Update `src/views/bar/OrdersView.tsx` header toolbar with `QR de Mesas` button matching user screenshot
- [x] Wire modal open/close state and pass company tag/ID and name

### Phase 5: Public Digital Menu & Ordering Landing Overhaul
- [x] Overhaul `src/views/public/PublicMenuView.tsx` to include:
  - Table context URL parsing (`?mesa=` / `?table=`)
  - Table badge in header
  - Interactive cart state (items, quantities, subtotal, total)
  - Slide-out Cart Drawer / Modal
  - Customer checkout form
  - Direct Firestore order submission
  - WhatsApp order summary generator
  - Order success confirmation view

### Phase 6: Verification & Git Commit
- [x] Run `npm run build` to verify 0 errors
- [x] Update Plan 014 execution log
- [x] Commit implementation and push to `origin/master`

---

## 5. Execution Log / What Was Done

### 2026-11-23 — Implementation Record
1. **Domain & Services:**
   - Extended `Order` interface in `src/types/bar.ts` with optional metadata: `customerName`, `customerPhone`, `paymentMethod`, and `origin`.
   - Added `createPublicOrder` in `src/services/orderService.ts` creating Firestore orders with `origin: 'qr_mesa'` and `status: 'pendiente'` scoped to `companyId`.
2. **Table QR Generator Modal (`src/components/bar/TableQRGeneratorModal.tsx`):**
   - Implemented full generator modal matching the user's uploaded screenshot.
   - Built table count input, table preview selector, dashed preview card, QR code generation with `api.qrserver.com`, link copy with feedback, and ready-to-cut print window generator for all tables.
3. **Orders View Integration (`src/views/bar/OrdersView.tsx`):**
   - Added `QR de Mesas` button in the header toolbar beside "Actualizar" and "+ Nuevo Pedido".
   - Integrated the modal triggering table count calculation from registered tables.
4. **Public Digital Menu & Table Ordering Landing (`src/views/public/PublicMenuView.tsx`):**
   - Added table query param parsing (`?mesa=X` or `?table=X`) and header table badge.
   - Built interactive cart with floating bottom bar indicator.
   - Built slide-out cart drawer with quantity increments/decrements, item removal, and table checkout form.
   - Implemented order submission to Firestore `/orders` and WhatsApp receipt confirmation link.
5. **Verification & Delivery:**
   - Ran `npm run build` confirming 0 TypeScript or Vite compilation errors.
   - Pushed changes to `origin/master` with co-authorship trailer.

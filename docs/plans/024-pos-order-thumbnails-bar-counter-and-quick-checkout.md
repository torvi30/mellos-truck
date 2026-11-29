# Plan 024: POS Order Thumbnails, Bar Counter Sales & Instant Quick Checkout

## 1. Objectives & Context
In `OrdersView.tsx` ("Nuevo Pedido" modal and order cards):
1. **Product Visuals**: The modal currently lists items as plain text without product photos. Staff and cashiers need lightweight, clear thumbnail images (`w-11 h-11`, object-cover with fallback) to rapidly recognize bottles and drinks on busy bar shifts.
2. **Order Destination (Barra vs Mesa)**: The modal currently forces selecting a salon table from `tables`. In bars and cafes, a significant volume of sales happens directly at the **Barra (Bar counter)** or for takeaway, without occupying a physical salon table. Staff needs a seamless toggle between **🍸 Barra / Mostrador** and **🍽️ Mesa**.
3. **Instant Quick Checkout (Cobro en Caja)**:
   - When selling at the bar, customers pay immediately. Currently, closing an order requires cycling through 4 sequential statuses (`pendiente -> en_preparacion -> listo -> entregado -> pagado`), which slows down cashier operations.
   - Staff needs a direct **"⚡ Crear y Cobrar Ahora"** button in the modal and a direct **"Cobrar ($...)"** button on any active order card with payment method selection (Efectivo, Transferencia/Nequi, Tarjeta/Datáfono), immediately registering the sale into the active cash register session.

## 2. Architectural Decisions & ADR References
- **ADR 002 & ADR 012 (Bar & Café Operations & Multi-Tenancy)**: Standardized order schema in Firestore `/orders` collection.
- **Order Origin & Destination**:
  - `tableId`: `'barra'` or table id.
  - `tableName`: `'🍸 Barra / Mostrador'` or `'🍽️ Mesa #X'`.
  - `origin`: `'pos'` for cashier orders.
- **Direct Checkout Workflow**:
  - `createOrder` accepts initial status `pagado` with `paidAt: serverTimestamp()` and `paymentMethod`.
  - Order card includes direct `Cobrar` quick action modal, allowing one-tap settlement.

## 3. Requirements
- Add lightweight product thumbnails with `DEFAULT_PRODUCT_IMAGE` fallback in `OrdersView.tsx` "Nuevo Pedido" modal.
- Add "Tipo de Pedido" selector (`🍸 Barra / Mostrador` vs `🍽️ Mesa de Salón`).
- Add "Crear y Cobrar Ahora" button in "Nuevo Pedido" modal.
- Add direct "Cobrar" action button with payment method selection on all active order cards.
- Integrate smoothly with `CashRegisterView` session sales calculation.
- Maintain full responsiveness across desktop, tablet, and mobile.

## 4. Phased Task Checklist
- [x] Phase 1: Update `OrdersView.tsx` "Nuevo Pedido" modal with product thumbnail images and Barra vs Mesa toggle.
- [x] Phase 2: Implement direct "Crear y Cobrar Ahora" in modal and quick "Cobrar" payment modal on order cards.
- [x] Phase 3: Verify TypeScript compilation and Vite production build (`npx tsc -b && npm run build`).
- [x] Phase 4: Commit changes with mandatory co-author trailer and document execution log.

## 5. Execution Log / Record of What Was Done
1. **Product Visual Thumbnails in Order Creation**:
   - Integrated lightweight image thumbnails (`w-11 h-11`, rounded-lg, object-cover) next to each product in the "Nuevo Pedido" modal item list with automatic fallback to `DEFAULT_PRODUCT_IMAGE`.
   - Enabled tactile stepper controls (`[-] qty [+]`) with quantity badges for rapid bottle and drink selection.
2. **Flexible Order Destination (Barra / Mostrador vs Mesa de Salón)**:
   - Added a direct toggle between `🍸 Barra / Mostrador` (for counter sales, walk-in customers, and quick bar orders) and `🍽️ Mesa de Salón` (dropdown of physical tables).
   - Saved destination directly to Firestore `/orders` collection with proper tableId and tableName labeling.
3. **Instant Quick Checkout & One-Tap Cash Settlement**:
   - Added `⚡ Cobrar Ahora` button in the "Nuevo Pedido" modal for immediate payment with payment method selection (Efectivo, Transferencia/Nequi, Tarjeta/Datáfono), immediately creating the order as `pagado` and crediting cash register sales.
   - Added direct `Cobrar` button on all active order cards, allowing staff to settle and close an order in 1 tap without navigating through intermediate preparation statuses.
4. **Validation**:
   - Executed `npx tsc -b && npm run build` with 0 errors in 574ms.

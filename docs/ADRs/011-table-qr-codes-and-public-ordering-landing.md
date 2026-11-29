# ADR 011: Table QR Code Generation & Public Digital Menu Landing with Table-Context Ordering

## Status
Accepted

## Date
2026-11-23

## Context & Problem Statement
In food and beverage establishments (bars, cafés, pubs, and restaurants), customers expect to scan a QR code placed on their table to browse the menu and order without waiting for waitstaff.

Previously, `/menu/:companyId` offered only a static read-only view, and there was no built-in way for venue managers to generate, preview, and print table-specific QR codes. Furthermore, when customers opened the menu, there was no contextual knowledge of their physical table number, nor an interactive cart to place orders directly into the establishment's POS/Orders queue.

We need a solution that:
1. Enables managers to generate and print table QR codes with professional branding directly from the Orders and Tables management views.
2. Encodes the table parameter into the QR URL: `${baseUrl}/menu/${companyId}?mesa=${tableNumber}`.
3. Provides an interactive public digital menu landing page that detects table context, showcases product images, supports cart management, and submits orders directly to Cloud Firestore with strict multi-tenant scoping (`companyId`).
4. Follows the visual design and UX workflow inspired by `auth-foundation` (`TableQRGeneratorModal.tsx` and `CompanyLandingPage.tsx`) while strictly adhering to this repository's architectural patterns (pure client-side SPA, Tailwind CSS, TanStack Query, and Firestore).

## Decision Drivers
- **Simplicity & Zero Backend (ADR 001 & ADR 002):** Maintain client-side execution; generate QR codes via high-reliability vector/raster QR image service (`https://api.qrserver.com/v1/create-qr-code/`) with zero heavy bundle dependencies.
- **Table Context Awareness:** Customers scanning table QRs must see their table number highlighted (e.g. `🍽️ Mesa #1`) and their order must automatically associate with that table.
- **Operational Integration:** Orders placed from the digital menu must write to `/orders` with `companyId` and status `pendiente`, instantly appearing on the manager's live orders dashboard.
- **Printable Readiness:** Managers must be able to print all table cards in a single click with pre-formatted cut lines.

## Architectural Design

### 1. Table QR Generation Modal (`TableQRGeneratorModal.tsx`)
- Configurable table count: Defaults to the establishment's actual table count from `useTables` (or customizable numeric input).
- Preview selector: Dropdown to pick any table (1 to N) to inspect its card.
- Ticket preview card:
  - Business name (derived from `company.name` per ADR 009)
  - Table indicator (`🍽️ Mesa #X`)
  - Dynamic QR code image
  - Table URL with one-click copy and "open in new tab" verification
- Printable format: Generates a self-contained HTML print sheet (`window.open` + `window.print()`) rendering all table cards with dashed cut borders, business name, and instructions.

### 2. Public Ordering Landing Page (`PublicMenuView.tsx`)
- Reads route param `companyId` and URL query parameters (`?mesa=X` or `?table=X`).
- Fetches company branding, active categories, and available menu items.
- Displays:
  - Header with business logo, name, and active table badge (`🍽️ Mesa #X`).
  - Interactive category filter tabs.
  - Product grid with images (fallback to `DEFAULT_PRODUCT_IMAGE` per ADR 010), descriptions, and price formatting in COP.
  - Interactive cart drawer: quantity adjustments (+ / -), subtotal, and total.
  - Table checkout form: captures customer name, notes, payment method, and confirms table number.
  - Firestore submission: creates document in `/orders` with `companyId`, `status: 'pendiente'`, `tableNumber`, `items`, and `total`.
  - WhatsApp notification bridge: provides an optional button to send the order receipt to the venue's WhatsApp.

## Consequences
- **Positive:** Full self-service ordering workflow for bar and café patrons; venue staff can print QR cards in seconds without graphic designers; orders flow seamlessly into the existing POS without server functions.
- **Negative:** Relies on public internet access for the QR rendering service (`api.qrserver.com`); public order submission requires Firestore security rules to allow unauthenticated document creation where `companyId` matches a valid company.

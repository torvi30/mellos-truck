# ADR 013: Heavy Truck Workshop & Customization Multi-Tenant Vertical

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago

---

## Context

The SaaS core platform was initially extended to support the Bar & Café vertical (ADR 009). The user now requires synchronizing the complete functionality, designs, and domain workflows from the heavy vehicle workshop and parts store prototype (`/home/victor/Escritorio/mello-truck`).

The source repository (`mello-truck`) is **strictly single-tenant**, designed around a single company ("Mellos Truck S.A.S.") with hardcoded collections and credentials. To integrate this domain into `bares-company`, all business capabilities, visual designs, and public endpoints must be refactored into a **fully isolated multi-tenant architecture** per ADR 002.

The heavy truck workshop domain includes:
1. **Interactive Workshop Kanban (Patio & Taller):** 5-stage vehicle lifecycle (`Ingreso`, `Taller`, `Pintura`, `Terminado`, `Entregado`), labor and parts accounting, automatic parts stock deduction upon order updates, WhatsApp magic link generation, and printable proforma invoices with QR codes.
2. **Container Parts & Accessories Inventory:** Real-time catalog with SKU, critical stock threshold alerts, categories (Lujos, Iluminación, Estructura, Acero Inoxidable, Escapes y Cornetas), compatibility lists, and Cloudinary image uploads.
3. **Heavy Truck Fleet (Mulas & Camiones):** Registry of heavy duty tractomulas (Kenworth, Mack, Peterbilt, Freightliner, International) linked to clients, license plates, technical specs (engine, transmission, traction), and modifications.
4. **Workshop Clients:** Customer database with contact details, company affiliations, and vehicle relationships.
5. **Commercial Quotes Pipeline:** Inbound quote requests from the public landing, status transitions (`nueva`, `contactado`, `convertida`, `descartada`), and one-click conversion to work orders.
6. **Showroom Studio & Magic Links:** High-definition transformation showcase with before/after comparison slider, interactive 360°/detail hotspots, and personalized public magic links (`/:companyTag/galeria/:slug`) for customer WhatsApp sharing.
7. **Workshop Landing CMS:** Tenant-customizable landing configuration (hero slogans, announcement bar, metric badges, before/after showcase, testimonials, Google Maps embed, Waze links).
8. **Public Commercial Views:** Cinematic dark industrial public landing (`/:companyTag/taller`), vehicle transformation showroom (`/:companyTag/galeria/:slug`), and real-time public license-plate tracker modal.

---

## Architectural Decision

1. **Multi-Tenancy Isolation (ADR 002):**
   - All workshop entities reside in root-level Firestore collections.
   - Every document MUST contain a `companyId` field matching the tenant.
   - Standard queries MUST filter by `.where('companyId', '==', currentUser.companyId)`.
   - Superadmin users retain global visibility and can toggle active tenant contexts.

2. **Root-Level Firestore Collections:**
   - `/workshop_parts`: Inventory of parts, luxury items, and accessories.
   - `/work_orders`: Work orders tracking truck transformations through Kanban stages.
   - `/workshop_quotes`: Quote inquiries received through the public landing.
   - `/workshop_clients`: Workshop customer directory.
   - `/workshop_vehicles`: Registered trucks and vehicle fleet.
   - `/workshop_showroom`: Projects curated for public and customer showcase.
   - `/workshop_landing_configs`: Landing page CMS configuration per tenant (keyed by `companyId` or embedded within `companies/{id}`).

3. **Multi-Vertical Company Navigation:**
   - Companies have a `vertical` field (`'bar-cafe'`, `'workshop'`, or custom).
   - In `DashboardLayout`, navigation items are dynamically filtered by vertical:
     - When `company.vertical === 'workshop'` (or when a superadmin chooses a workshop company), the sidebar exposes the **Taller & Patio Pesado** suite.
     - When `company.vertical === 'bar-cafe'` (or standard bar), the sidebar exposes the **Bar & Café** operations suite.
     - Global/superadmin users can access both suites or switch tenant scopes seamlessly.

4. **Public Endpoints & Slug Routing (ADR 012):**
   - The public landing is accessible at `/:companyTag/taller` or `/:slug/taller`.
   - The magic showroom is accessible at `/:companyTag/galeria/:slug`.
   - Unauthenticated users can view the showroom and query truck status via license plate tracker without login.

5. **Visual Design & Dark Industrial Theme:**
   - The workshop UI adopts a high-contrast dark industrial theme (`carbon-950`, `truck-amber`, `chrome-*`, and glow shadows).
   - These design tokens are incorporated into Tailwind CSS v4 `@theme` in `src/index.css` without breaking the existing bar/restaurant theme.

6. **No Custom Node/Express Backend (ADR 001):**
   - The source repository had legacy Express endpoints and Telegram bots.
   - In accordance with ADR 001, no custom Node backend servers or Cloud Functions are used. All logic, stock deductions, CSV exports, WhatsApp links, and invoice generation remain 100% client-side SPA.

---

## Role Capability Matrix

| Capability | superadmin | admin | user (mechanic / staff) | public |
|---|---|---|---|---|
| Manage Workshop Kanban & Work Orders | ✅ | ✅ | ✅ | ❌ |
| Update Work Order Stage / Details | ✅ | ✅ | ✅ | ❌ |
| Generate Printable Proforma Invoice | ✅ | ✅ | ✅ | ❌ |
| Manage Container Parts Inventory | ✅ | ✅ | ❌ | ❌ |
| View Inventory & Stock Alerts | ✅ | ✅ | ✅ | ❌ |
| Manage Clients & Fleet Vehicles | ✅ | ✅ | ✅ | ❌ |
| Manage Quotes Pipeline | ✅ | ✅ | ❌ | ❌ |
| Submit Public Quote Request | 🌐 | 🌐 | 🌐 | ✅ |
| Curate Showroom & Hotspots | ✅ | ✅ | ❌ | ❌ |
| Edit Workshop Landing CMS | ✅ | ✅ | ❌ | ❌ |
| View Public Workshop Landing | 🌐 | 🌐 | 🌐 | ✅ |
| Track Truck by Plate (Public Modal) | 🌐 | 🌐 | 🌐 | ✅ |
| View Public Magic Showroom Link | 🌐 | 🌐 | 🌐 | ✅ |

---

## Consequences

- **Positive:** Full parity with the single-tenant `mello-truck` system while gaining true multi-tenant scalability, white-label branding, and role-based access.
- **Positive:** Zero backend server overhead; instant deployment on Firebase Auth, Firestore, and client-side Vite.
- **Positive:** Seamless co-existence with the Bar & Café vertical in a single unified SaaS platform.

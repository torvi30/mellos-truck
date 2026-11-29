# Plan 027: Mello Truck Multi-Tenant Vertical Migration

**Status:** `In Progress`  
**Created:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago

---

## 1. Objectives & Context

Synchronize all functionality, designs, and domain workflows from the heavy-duty vehicle customization workshop prototype (`/home/victor/Escritorio/mello-truck`) into the multi-tenant SaaS Core platform (`bares-company`).

The source repository is **single-tenant** and tailored exclusively to a single workshop. The target platform is **strictly multi-tenant** (ADR 002), separating data per `companyId` across root-level collections, supporting role-based access control (ADR 003), dynamic vertical-based navigation, customizable branding, public magic link showrooms, and real-time vehicle tracking.

---

## 2. Architectural Decisions & ADR References

- [ADR 013](../ADRs/013-truck-workshop-multitenant-vertical.md) — Heavy Truck Workshop & Customization Multi-Tenant Vertical
- [ADR 001](../ADRs/001-stack-and-architecture.md) — SPA Stack (Vite + React + TS + Tailwind + TanStack Query + Firebase)
- [ADR 002](../ADRs/002-backend-and-tenancy.md) — Root-level Firestore collections with strict `companyId` filtering
- [ADR 003](../ADRs/003-security-and-rbac.md) — Role-based access control (`superadmin`, `admin`, `user`)
- [ADR 007](../ADRs/007-git-coauthorship-convention.md) — Mandatory git co-author trailer
- [ADR 008](../ADRs/008-spanish-user-facing-ui.md) — 100% Spanish user-facing UI
- [ADR 010](../ADRs/010-product-catalog-and-cloudinary-integration.md) — Cloudinary media upload integration
- [ADR 012](../ADRs/012-custom-company-public-links-and-slug-management.md) — Custom public company links & slug resolution

---

## 3. Requirements

### 3.1 Functional Requirements

1. **Patio & Taller (Kanban Board):**
   - 5-stage drag/drop or stage-select workflow: `Ingreso` (Diagnóstico), `Taller` (Pailería), `Pintura` (Poliuretano), `Terminado` (Control Calidad), `Entregado` (Despachado).
   - Real-time work order cards with vehicle info, plate, client phone, color, labor cost, parts total, and thumbnail images.
   - Part assignment: Pick items from container inventory; automatically deduce stock upon order submission/assignment.
   - Proforma Invoice Generator Modal: Printable executive bill with QR code, company details, itemized parts, labor subtotal, and tax totals.
   - Magic Link Generator: Generate unique slug & WhatsApp share link for the client.

2. **Inventario Container (Heavy-Duty Parts Catalog):**
   - Catalog of heavy vehicle parts (bumpers, drop visors, train horns, LED watermelon lights, Alcoa forged wheels, spike lug nuts).
   - Critical stock alerts (`min_stock_alert`), SKU, price, materials, compatibility, installation time, and warranty.
   - Image upload via Cloudinary or URL input.

3. **Flota de Mulas (Heavy Truck Fleet):**
   - Vehicle registry per company: Brand (Kenworth, Mack, Peterbilt, Freightliner, International), Line, Model, License Plate, Traction, Engine, Transmission, installed accessories, and photos.
   - Linked to workshop client directory.

4. **Clientes del Taller (Workshop Clients):**
   - Customer profile: Name, phone/WhatsApp, city, company, fleet notes, and linked vehicles.

5. **Cotizaciones (Quotes Pipeline):**
   - Inbound quotes received from public landing page or created manually.
   - Status pipeline (`nueva`, `contactado`, `convertida`, `descartada`).
   - One-click convert quote into a formal Work Order in the Kanban board.

6. **Showroom Studio & Magic Links:**
   - Curate showcase projects with Before/After images, 360°/detail hotspots (bumper, visor, spikes, pipes), technical specs, and video URLs.
   - Magic link generation with custom slugs.

7. **Workshop Landing CMS (Editor de Página Web):**
   - Tenant settings editor for the workshop landing: Announcement banner, Hero headline, Subtitle, Slogans, Metrics counters, Before/After comparison defaults, Testimonials manager, Location, Opening hours, Google Maps, Waze links.

8. **Public Views (No Auth Required):**
   - Public Cinematic Landing (`/:companyTag/taller` or `/:slug/taller`): Dark industrial aesthetic, hero showcase, interactive Before/After comparison slider, container parts catalog preview, quote request form, testimonials, map & location.
   - Truck Tracker Modal: Search by license plate to view live Kanban stage, progress percentage, and stage notes.
   - Public Magic Showroom (`/:companyTag/galeria/:slug`): High-definition vehicle transformation showcase with Before/After slider, interactive spec cards, hotspot inspection, and WhatsApp contact button.

### 3.2 Technical Requirements

- Strict multi-tenant security rules in `firestore.rules` for `/workshop_parts`, `/work_orders`, `/workshop_quotes`, `/workshop_clients`, `/workshop_vehicles`, `/workshop_showroom`, and `/workshop_landing_configs`.
- Dark industrial design tokens added to `@theme` in `src/index.css`.
- Public showroom assets copied to `public/images/showroom/`.
- TanStack Query hooks for real-time and optimistic UI updates.
- 0 TypeScript compiler errors (`npx tsc -b`).

---

## 4. Phased Task Checklist

### Phase 1: Documentation & Initial Commit
- [x] Create ADR 013 (`docs/ADRs/013-truck-workshop-multitenant-vertical.md`)
- [x] Create Plan 027 (`docs/plans/027-mello-truck-multitenant-vertical-migration.md`)
- [x] Update `docs/plans/README.md` catalog

### Phase 2: Assets & Dark Industrial Theme Tokens
- [x] Copy showroom assets from `mello-truck/client/public/images/showroom/` to `public/images/showroom/`
- [x] Add `carbon-*`, `truck-*`, and `glow-*` color and shadow tokens to `@theme` in `src/index.css`

### Phase 3: Domain Types & Firestore Security Rules
- [x] Create `src/types/workshop.ts` with all TypeScript interfaces and default seed constants
- [x] Update `firestore.rules` with multi-tenant rules for workshop collections
- [x] Deploy updated Firestore security rules using `firebase deploy --only firestore:rules`

### Phase 4: Service Layer & TanStack Query Hooks
- [x] Create `src/services/workshopService.ts` with multi-tenant Firestore CRUD operations and inventory stock deduction logic
- [x] Create `src/hooks/useWorkshop.ts` with TanStack Query hooks

### Phase 5: Reusable Workshop Components & Modals
- [x] Create `src/components/workshop/BeforeAfterSlider.tsx`
- [x] Create `src/components/workshop/TransformationShowcase.tsx`
- [x] Create `src/components/workshop/TruckTrackerModal.tsx`
- [x] Create `src/components/workshop/InvoiceModal.tsx`
- [x] Create `src/components/workshop/QuickQuoteModal.tsx`
- [x] Create `src/components/workshop/WorkshopPartModal.tsx`
- [x] Create `src/components/workshop/WorkOrderModal.tsx`

### Phase 6: Workshop Admin Views
- [x] Create `src/views/workshop/WorkshopKanbanView.tsx` (Kanban board, stages, parts allocation, invoice & magic links)
- [x] Create `src/views/workshop/WorkshopInventoryView.tsx` (Container parts inventory, stock alerts, CSV export)
- [x] Create `src/views/workshop/WorkshopVehiclesView.tsx` (Heavy truck fleet registry)
- [x] Create `src/views/workshop/WorkshopClientsView.tsx` (Workshop clients directory)
- [x] Create `src/views/workshop/WorkshopQuotesView.tsx` (Quotes pipeline and conversion)
- [x] Create `src/views/workshop/WorkshopShowroomView.tsx` (Showroom studio & hotspot editor)
- [x] Create `src/views/workshop/WorkshopMagicLinksView.tsx` (Magic links manager)
- [x] Create `src/views/workshop/WorkshopLandingEditorView.tsx` (Landing CMS editor)

### Phase 7: Public Cinematic Views & Router Integration
- [x] Create `src/views/public/PublicWorkshopLandingView.tsx` (`/:companyTag/taller`)
- [x] Create `src/views/public/PublicWorkshopShowroomView.tsx` (`/:companyTag/galeria/:slug`)
- [x] Update `src/layouts/DashboardLayout.tsx` with dynamic vertical navigation for workshop tenants
- [x] Update `src/App.tsx` routes with workshop admin and public views

### Phase 8: Verification & Git Commit
- [x] Run `npx tsc -b` and `npm run build` to verify 0 errors
- [x] Verify views in browser
- [x] Git commits with mandatory co-author

---

## 5. Execution Log

- **2026-11-29:** Plan 027 drafted and approved. ADR 013 created. Architecture roadmap established.
- **2026-11-29 (Assets & Theme):** Migrated all 7 high-resolution showroom images and logo from source repository to `public/images/showroom/` and `public/images/mello-logo.png`. Configured dark industrial design system with `carbon-*`, `truck-*`, and `chrome-*` color and glow tokens in `src/index.css`.
- **2026-11-29 (Types & Security Rules):** Defined comprehensive TypeScript models in `src/types/workshop.ts`. Updated `firestore.rules` with strict multi-tenant boundary checks for workshop entities and deployed to Google Cloud Firestore with `firebase deploy --only firestore:rules`.
- **2026-11-29 (Services & Hooks):** Implemented multi-tenant CRUD services in `src/services/workshopService.ts` including work order stage updates, inventory stock decrement on part assignment, and demo data seeder. Created TanStack Query hooks in `src/hooks/useWorkshop.ts`.
- **2026-11-29 (Components & Admin Views):** Developed 7 reusable workshop components (`BeforeAfterSlider`, `TransformationShowcase`, `TruckTrackerModal`, `InvoiceModal`, `QuickQuoteModal`, `WorkOrderModal`, `WorkshopPartModal`) and 8 admin views (`WorkshopKanbanView`, `WorkshopInventoryView`, `WorkshopVehiclesView`, `WorkshopClientsView`, `WorkshopQuotesView`, `WorkshopShowroomView`, `WorkshopMagicLinksView`, `WorkshopLandingEditorView`).
- **2026-11-29 (Public Views & Routing):** Created public landing (`/:companyTag/taller`) and magic showroom (`/:companyTag/galeria/:slug`). Updated `DashboardLayout.tsx` with dynamic navigation switching based on `company.vertical` and `App.tsx` with resilient lazy loading.
- **2026-11-29 (Verification):** Tested clean compilation with `npx tsc -b` (0 errors) and built full production distribution with `npm run build` (success).

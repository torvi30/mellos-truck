# Master Roadmap & Engineering Plans

> **Notice:** Following [ADR 005](./ADRs/005-changelog-and-planning-record.md), all detailed architecture plans and execution logs are tracked individually within the [`docs/plans/`](./plans/) directory.

## Master Plan Catalog Summary

The platform has executed **27 engineering plans** across the Core Seed, Bar/Café vertical, and Heavy Truck Workshop vertical:

- **Core Seed & Auth Foundations (Plans 001 – 011):** Multi-tenant scoping, Firebase Auth, Google OAuth, RBAC superadmin switchers, Spanish localization, and theme toggling.
- **Bar & Café Business Vertical (Plans 012 – 026):** Menu categories, table QR codes, POS ordering, cash registers, Cloudinary image upload, and tenant public landing links.
- **Heavy Truck Workshop Vertical (Plan 027):**
  - **Plan Document:** [`docs/plans/027-mello-truck-multitenant-vertical-migration.md`](./plans/027-mello-truck-multitenant-vertical-migration.md)
  - **ADR Document:** [`docs/ADRs/013-truck-workshop-multitenant-vertical.md`](./ADRs/013-truck-workshop-multitenant-vertical.md)
  - **Status:** `Completed`
  - **Features:** 5-stage Patio Kanban board, Container inventory with low-stock alerts, Heavy truck fleet registry, Workshop customer directory, Inbound quote conversion, Showroom Studio 4K with Before/After slider, Magic links sharing, and Public cinematic landing (`/:companyTag/taller`).

---

## Master Changelog Summary

- **2026-11-29:**
  - Migrated Mello Truck vertical into full multi-tenant architecture under [ADR 013](./ADRs/013-truck-workshop-multitenant-vertical.md) and [Plan 027](./plans/027-mello-truck-multitenant-vertical-migration.md).
  - Built 8 admin modules (`WorkshopDashboardView`, `WorkshopKanbanView`, `WorkshopInventoryView`, `WorkshopVehiclesView`, `WorkshopClientsView`, `WorkshopQuotesView`, `WorkshopShowroomView`, `WorkshopMagicLinksView`, `WorkshopLandingEditorView`).
  - Built 2 public views (`PublicWorkshopLandingView`, `PublicWorkshopShowroomView`).
  - Added reusable workshop components (`BeforeAfterSlider`, `TransformationShowcase`, `TruckTrackerModal`, `InvoiceModal`, `QuickQuoteModal`, `ProductDetailModal`, `CinematicVideoPlayer`).
  - Deployed multi-tenant Firestore security rules to Google Cloud.
  - Succeeded in clean production compilation with `npx tsc -b` and `npm run build` (0 errors).
- **2026-11-25:**
  - Plan 026: Auth-foundation landing showcase and 6-tab admin branding suite.
- **2026-11-24:**
  - Plans 020 – 025: Customizable payment methods, resilient lazy loading, mobile responsive drawer, product photo POS quick checkout, and superadmin company switcher.
- **2026-11-23:**
  - Plans 012 – 019: Bar & Café vertical migration, Cloudinary media integration, Table QR digital menu landing, and Firestore rules cloud deployment.
- **2026-10-24 – 2026-11-12:**
  - Plans 001 – 011: Initial core seed architecture, multi-tenant isolation, Google OAuth, and strict RBAC.

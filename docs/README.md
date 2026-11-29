# Documentation Index

Welcome to the Multi-Tenant SaaS Platform documentation.
This directory contains all technical specifications, architectural decision records (ADRs), and operational plans governing the system.

## Directory Structure

```text
docs/
├── ADRs/                         # Architecture Decision Records (001 to 019)
│   ├── 001-stack-and-architecture.md
│   ├── ...
│   ├── 013-truck-workshop-multitenant-vertical.md
│   ├── 014-workshop-patio-kanban-and-invoicing.md
│   ├── 015-container-inventory-and-parts-deduction.md
│   ├── 016-showroom-studio-and-transformation-hotspots.md
│   ├── 017-public-workshop-landing-and-vehicle-tracking.md
│   ├── 018-workshop-executive-dashboard-and-financial-kpis.md
│   └── 019-cinematic-video-streaming-and-parts-modal.md
├── plans/                        # Feature plans and historical execution logs
│   ├── README.md                 # Complete plan catalog (001 to 033)
│   ├── template.md               # Standardized template for new feature plans
│   ├── ...
│   ├── 027-mello-truck-multitenant-vertical-migration.md # Heavy Truck Vertical Migration
│   ├── 028-workshop-patio-kanban-and-invoicing.md
│   ├── 029-container-inventory-and-stock-alerts.md
│   ├── 030-showroom-studio-and-transformation-hotspots.md
│   ├── 031-public-workshop-landing-and-plate-tracking.md
│   ├── 032-workshop-executive-dashboard-and-financial-kpis.md
│   └── 033-cinematic-video-player-and-parts-inspection-modal.md
├── system-specifications.md      # Core data models, identity flows, and RBAC specs
├── ai-agent-skill.md             # Reference copy of the AI Agent Skill definition
└── project-plan-and-tasks.md     # Master roadmap summary
```

---

## Architectural Decision Records (ADRs)

| ADR | Title | Status | Scope |
| :--- | :--- | :--- | :--- |
| [ADR 001](./ADRs/001-stack-and-architecture.md) | Technology Stack & Client-Side Architecture | `Accepted` | React 18 SPA, Vite, TypeScript, Tailwind CSS, TanStack Query, Firebase Auth/Firestore |
| [ADR 002](./ADRs/002-backend-and-tenancy.md) | Backend Architecture & Multi-Tenancy Isolation | `Accepted` | Strict `companyId` scoping on root-level collections, zero custom backend server |
| [ADR 003](./ADRs/003-security-and-rbac.md) | Role-Based Access Control (RBAC) & Security | `Accepted` | Superadmin, Tenant Admin, Employee roles, frontend guards & Firestore rules |
| [ADR 004](./ADRs/004-language-conventions.md) | Ubiquitous Language & Code Conventions | `Accepted` | English for code, schemas, variables, commits, ADRs, documentation |
| [ADR 005](./ADRs/005-changelog-and-planning-record.md) | Feature Planning Protocol & Execution Changelog | `Accepted` | Mandatory pre-implementation plans in `docs/plans/` |
| [ADR 006](./ADRs/006-deferred-security-rules.md) | Firestore Security Rules Deployment & Enforcement | `Accepted` | Strict declarative security rules deployed to Cloud Firestore |
| [ADR 007](./ADRs/007-git-coauthorship-convention.md) | Git Co-Authorship & Attribution Convention | `Accepted` | Mandatory `Co-authored-by: Daniel Buitrago` trailer on every commit |
| [ADR 008](./ADRs/008-spanish-user-facing-ui.md) | Spanish User-Facing UI Localization | `Accepted` | 100% Spanish customer and tenant user interface |
| [ADR 009](./ADRs/009-bar-cafe-vertical-domain.md) | Bar & Café Vertical Domain Architecture | `Accepted` | Menu, tables, orders, inventory, POS, cash register, reservations |
| [ADR 010](./ADRs/010-product-catalog-and-cloudinary-integration.md) | Product Catalog & Cloudinary Media Integration | `Accepted` | Media uploads, direct CDN unsigned presets, unified inventory |
| [ADR 011](./ADRs/011-table-qr-codes-and-public-ordering-landing.md) | Table QR Codes & Public Ordering Landing | `Accepted` | Instant table QR generation and public digital ordering landing |
| [ADR 012](./ADRs/012-custom-company-public-links-and-slug-management.md) | Custom Company Public Links & Slug Management | `Accepted` | Dynamic multi-tenant slug routing and links management |
| [ADR 013](./ADRs/013-truck-workshop-multitenant-vertical.md) | Heavy Truck Workshop Multi-Tenant Vertical | `Accepted` | Industrial workshop patio, Kanban, container parts, fleet, magic showroom |
| [ADR 014](./ADRs/014-workshop-patio-kanban-and-invoicing.md) | Workshop Patio Kanban Board, Work Order Lifecycle & Invoicing Proforma | `Accepted` | 5-stage patio flow, container parts consumption, and printable proforma invoices |
| [ADR 015](./ADRs/015-container-inventory-and-parts-deduction.md) | Container Inventory Management, Critical Stock Alerting & Direct Cloudinary Media | `Accepted` | Container catalog, shelf coordinates, threshold alerts, and direct unsigned uploads |
| [ADR 016](./ADRs/016-showroom-studio-and-transformation-hotspots.md) | Showroom Studio 4K, Interactive Before/After Comparison & Inspection Hotspots | `Accepted` | Hardware-accelerated GPU clip-path Before/After slider and 360 inspection hotspots |
| [ADR 017](./ADRs/017-public-workshop-landing-and-vehicle-tracking.md) | Public Workshop Cinematic Landing, Live Truck Plate Tracker & WhatsApp Lead Pipeline | `Accepted` | Public landing (/:companyTag/taller), live truck plate tracker, and quote conversion |
| [ADR 018](./ADRs/018-workshop-executive-dashboard-and-financial-kpis.md) | Executive Workshop Control Center, Financial Metrics & Fleet Brand Analytics | `Accepted` | Financial turnover, labor/parts billing breakdown, and truck brand distribution charts |
| [ADR 019](./ADRs/019-cinematic-video-streaming-and-parts-modal.md) | 4K Cinematic Video Streaming Player & Container Accessory Technical Inspection Modal | `Accepted` | Streaming video (MP4/YouTube/Vimeo) and container parts technical inspection modal |

---

## Operational Plans Catalog

All 33 operational feature plans and their execution logs are cataloged in detail in [docs/plans/README.md](./plans/README.md).

- **Current Major Migration**: [Plan 027 — Mello Truck Multi-Tenant Vertical Migration](./plans/027-mello-truck-multitenant-vertical-migration.md)
- **Workshop Subsystem Plans**: Plans 028, 029, 030, 031, 032, and 033.

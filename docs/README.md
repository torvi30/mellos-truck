# Documentation Index

Welcome to the Multi-Tenant SaaS Platform documentation.
This directory contains all technical specifications, architectural decision records (ADRs), and operational plans governing the system.

## Directory Structure

```text
docs/
├── ADRs/                         # Architecture Decision Records (001 to 013)
│   ├── 001-stack-and-architecture.md
│   ├── 002-backend-and-tenancy.md
│   ├── 003-security-and-rbac.md
│   ├── 004-language-conventions.md
│   ├── 005-changelog-and-planning-record.md
│   ├── 006-deferred-security-rules.md
│   ├── 007-git-coauthorship-convention.md
│   ├── 008-spanish-user-facing-ui.md
│   ├── 009-bar-cafe-vertical-domain.md
│   ├── 010-product-catalog-and-cloudinary-integration.md
│   ├── 011-table-qr-codes-and-public-ordering-landing.md
│   ├── 012-custom-company-public-links-and-slug-management.md
│   └── 013-truck-workshop-multitenant-vertical.md
├── plans/                        # Feature plans and historical execution logs
│   ├── README.md                 # Complete plan catalog (001 to 027)
│   ├── template.md               # Standardized template for new feature plans
│   ├── ...
│   └── 027-mello-truck-multitenant-vertical-migration.md # Heavy Truck Vertical Migration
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

---

## Operational Plans Catalog

All 27 operational feature plans and their execution logs are cataloged in detail in [docs/plans/README.md](./plans/README.md).

- **Current Major Migration**: [Plan 027 — Mello Truck Multi-Tenant Vertical Migration](./plans/027-mello-truck-multitenant-vertical-migration.md)

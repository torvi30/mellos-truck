# Engineering Plans & Execution Records

This directory contains the operational roadmaps and historical execution records for each feature and milestone in this repository.

## Planning Protocol
Every architectural shift, new vertical capability, or feature MUST have a dedicated plan before writing code, adhering to [ADR 005](../ADRs/005-changelog-and-planning-record.md).

### Workflow:
1. **Draft:** Copy [`template.md`](./template.md) to `NNN-<feature-name>.md`.
2. **Review:** Ensure design aligns with the core principles (KISS, YAGNI, Multi-tenancy isolation in ADRs).
3. **Execute:** Execute tasks step-by-step.
4. **Log:** Keep the task checklist updated (`[x]`) and record what was done and tested in the "Execution Log" section.

---

## Plan Catalog

| Plan ID | Title | Status | Created | Description |
| :--- | :--- | :--- | :--- | :--- |
| [001-initial-seed-architecture](./001-initial-seed-architecture.md) | Initial Core Seed Architecture & Multi-Tenant Setup | `Completed` | 2026-10-24 | Scaffolding, Auth, TanStack Query, RBAC, and Dashboards |
| [002-tenant-settings-and-profile](./002-tenant-settings-and-profile.md) | Tenant Settings, User Profile & Toast Notifications | `Completed` | 2026-10-24 | Profile editing, company settings, and feedback toasts |
| [003-architectural-enhancements](./003-architectural-enhancements.md) | Core Architectural Enhancements & Scalability Utilities | `Completed` | 2026-10-24 | Generic tenant hook, offline cache, data export, and lazy routing |
| [004-real-firebase-auth-and-storage](./004-real-firebase-auth-and-storage.md) | Real Firebase Auth & Firebase Storage Integration | `Completed` | 2026-10-24 | Remove mock fallbacks, strict Firebase Auth, and Storage uploads |
| [005-password-reset-flow](./005-password-reset-flow.md) | Password Reset Flow (Self-Service Recovery) | `Completed` | 2026-10-30 | Firebase Auth password recovery email and LoginView UX |
| [006-google-auth-account-selection](./006-google-auth-account-selection.md) | Google Auth Account Selection & Confirmation Prompt | `Completed` | 2026-11-01 | Enforce account chooser prompt in Google OAuth provider |
| [007-superadmin-rbac-and-tenant-assignment](./007-superadmin-rbac-and-tenant-assignment.md) | Strict Superadmin RBAC, Unassigned Tenant Guard & Platform User Management | `Completed` | 2026-11-12 | Two-tier RBAC, unassigned limited view, superadmin badge & user purge |
| [008-responsive-and-theme-switcher](./008-responsive-and-theme-switcher.md) | Responsive Design Optimization & Dark/Light Theme Switcher | `Completed` | 2026-11-12 | Full mobile/tablet/desktop responsiveness and light/dark theme toggle |
| [009-display-company-name-across-platform](./009-display-company-name-across-platform.md) | Display Company Name Across All Tenant Views & Platform Layouts | `Completed` | 2026-11-12 | Dynamic resolution and presentation of human-readable company names across layouts and views |
| [010-partner-superadmin-access](./010-partner-superadmin-access.md) | Centralized Superadmin Configuration & Partner Access | `Completed` | 2026-11-12 | Whitelist Daniel Buitrago (`danielb.alzate1@gmail.com`) as co-superadmin |
| [011-spanish-ui-localization-and-tenant-branding](./011-spanish-ui-localization-and-tenant-branding.md) | Full Spanish UI Localization & Tenant White-Label Branding | `Completed` | 2026-11-12 | 100% Spanish UI copy per ADR 008, dynamic company logo in sidebar, and tenant status guard |
| [012-bar-cafe-business-modules](./012-bar-cafe-business-modules.md) | Bar & Café Business Modules — Full Vertical Migration | `Completed` | 2026-11-23 | Full bar/café operational suite: Menu, Tables, Orders, Inventory, Cash Register, Reports, Reservations, QR Digital Menu |
| [013-ui-cleanup-and-cloudinary-product-integration](./013-ui-cleanup-and-cloudinary-product-integration.md) | UI Cleanup, Cloudinary Media Integration & Inventory Product Unification | `Completed` | 2026-11-23 | Remove overview, clean sidebar duplicate, remove ADRs in UI, Cloudinary uploads, fix inventory save, date presets in reports |
| [014-table-qr-codes-and-public-ordering-landing](./014-table-qr-codes-and-public-ordering-landing.md) | Table QR Codes Generation & Public Digital Menu Landing with Table Ordering | `Completed` | 2026-11-23 | Table QR generator modal in orders view, public digital menu landing with table context and cart checkout |
| [015-custom-company-public-links-and-slug-management](./015-custom-company-public-links-and-slug-management.md) | Custom Company Public Links & Slug Management | `Completed` | 2026-11-23 | Dedicated links management view, company settings public URL configuration, and dynamic slug routing |
| [016-typescript-vscode-and-client-types-resolution](./016-typescript-vscode-and-client-types-resolution.md) | TypeScript VS Code and Client Types Resolution | `Completed` | 2026-11-23 | Fix tsconfig.app.json types, create src/vite-env.d.ts, and configure VS Code workspace TypeScript |
| [017-menu-category-persistence-and-superadmin-tenant-context](./017-menu-category-persistence-and-superadmin-tenant-context.md) | Menu Category Persistence & Superadmin Tenant Context | `Completed` | 2026-11-23 | Fix menu category creation, payload sanitization, superadmin tenant switcher, and index fallback |
| [018-firestore-rules-deployment-and-number-input-ux](./018-firestore-rules-deployment-and-number-input-ux.md) | Firestore Rules Cloud Deployment & Number Input UX Fix | `Completed` | 2026-11-23 | Deploy rules to Google Cloud Firestore, case-insensitive superadmin auth, and eraseable number inputs |
| [019-public-landing-storefront-permissions-and-slug-resolution](./019-public-landing-storefront-permissions-and-slug-resolution.md) | Public Landing Storefront Permissions & Slug Resolution | `Completed` | 2026-11-23 | Allow public read on /companies, prioritize slug lookup over raw doc ID, and deploy rules |
| [020-admin-customizable-public-payment-methods](./020-admin-customizable-public-payment-methods.md) | Admin Customizable Public Payment Methods | `Completed` | 2026-11-24 | Configure accepted payment methods, custom labels, and instructions from tenant settings |
| [021-resilient-lazy-view-loading-and-default-exports](./021-resilient-lazy-view-loading-and-default-exports.md) | Resilient Lazy View Loading & Default Exports | `Completed` | 2026-11-24 | Centralized lazy loader with named/default fallback to prevent undefined lazy element errors |
| [022-mobile-tablet-desktop-responsive-refinement](./022-mobile-tablet-desktop-responsive-refinement.md) | Mobile, Tablet & Desktop Responsive & Touch UI Refinement | `Completed` | 2026-11-24 | Fix customer cart drawer clipping on mobile, unified drawer scrolling, touch targets, and staff view breakpoints |
| [023-public-menu-category-experience-and-search](./023-public-menu-category-experience-and-search.md) | Public Menu Category Experience, Visual Hierarchy & Live Search | `Completed` | 2026-11-24 | Category section headers, smart category icons, item counters, live search bar, and intuitive customer navigation |
| [024-pos-order-thumbnails-bar-counter-and-quick-checkout](./024-pos-order-thumbnails-bar-counter-and-quick-checkout.md) | POS Order Thumbnails, Bar Counter Sales & Instant Quick Checkout | `Completed` | 2026-11-24 | Product photo thumbnails in order creation, Barra vs Mesa destination toggle, and 1-click cash settlement |
| [025-superadmin-global-company-switcher](./025-superadmin-global-company-switcher.md) | Superadmin Global Company Switcher in Top Navigation | `Completed` | 2026-11-24 | Top navbar interactive company switcher for superadmins to switch tenant contexts instantly across all views |
| [026-auth-foundation-landing-and-admin-branding](./026-auth-foundation-landing-and-admin-branding.md) | Auth-Foundation Landing Showcase & Admin Branding Suite | `Completed` | 2026-11-25 | Dynamic color theming, promotional showcase hero, Google Maps embed, weekly hours schedule & 6-tab admin suite |
| [027-mello-truck-multitenant-vertical-migration](./027-mello-truck-multitenant-vertical-migration.md) | Mello Truck Multi-Tenant Vertical Migration | `Completed` | 2026-11-29 | Full heavy truck workshop, container inventory, kanban patio, fleet, showroom & public cinematic landing |
| [028-workshop-patio-kanban-and-invoicing](./028-workshop-patio-kanban-and-invoicing.md) | Heavy Truck Patio Kanban Board, Work Orders & Proforma Invoicing | `Completed` | 2026-11-29 | 5-stage patio lifecycle, parts consumption, and printable proforma invoices |
| [029-container-inventory-and-stock-alerts](./029-container-inventory-and-stock-alerts.md) | Container Inventory Management, Critical Stock Alerts & Cloudinary Uploads | `Completed` | 2026-11-29 | Warehouse catalog, shelf location, stock deduction, and direct Cloudinary media uploads |
| [030-showroom-studio-and-transformation-hotspots](./030-showroom-studio-and-transformation-hotspots.md) | Showroom Studio 4K, Before/After Slider & Inspection Hotspots | `Completed` | 2026-11-29 | GPU clip-path comparison slider, 360 detail hotspots, and custom slug generator |
| [031-public-workshop-landing-and-plate-tracking](./031-public-workshop-landing-and-plate-tracking.md) | Public Workshop Cinematic Landing, Live Plate Tracker & WhatsApp Lead Pipeline | `Completed` | 2026-11-29 | Public landing (/:companyTag/taller), live truck plate tracker modal, and quote pipeline |
| [032-workshop-executive-dashboard-and-financial-kpis](./032-workshop-executive-dashboard-and-financial-kpis.md) | Executive Workshop Control Center, Financial Metrics & Fleet Brand Analytics | `Completed` | 2026-11-29 | Executive control center, patio turnover, labor/parts billing, and truck brand distribution |
| [033-cinematic-video-player-and-parts-inspection-modal](./033-cinematic-video-player-and-parts-inspection-modal.md) | 4K Cinematic Video Player & Container Accessory Technical Inspection Modal | `Completed` | 2026-11-29 | Streaming video player (MP4/YouTube/Vimeo) and container parts technical inspection modal |
| [template](./template.md) | Feature Plan Template | `Reference` | 2026-10-24 | Standard template for drafting new feature plans |

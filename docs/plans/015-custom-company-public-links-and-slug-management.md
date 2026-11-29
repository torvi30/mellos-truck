# Plan 015: Custom Company Public Links & Slug Management

## 1. Objectives & Context
- Enable companies to configure a customized, human-friendly URL slug (e.g. `la-estacion`) for their public storefront and digital menu.
- Incorporate the dedicated "Configuración de Página Pública" card into the tenant settings view (`TenantSettingsView.tsx`), matching the reference design from `auth-foundation`.
- Build a dedicated management page (`PublicLinksManagementView.tsx` at `/dashboard/public-links`) where tenant admins and platform superadmins can manage, generate, copy, and test public company links and their associated QR codes.
- Support dual-mode public routing resolving companies by either custom slug (`/:companyTag/landing`, `/landing/:companyTag`) or standard ID (`/menu/:companyId`).
- Bind table QR codes automatically to custom slugs when configured.

---

## 2. Architectural Decisions & ADR References
- **[ADR 002: Backend and Tenancy](../ADRs/002-backend-and-tenancy.md):** Firestore document updates on `/companies/{companyId}`.
- **[ADR 007: Git Co-Authorship Convention](../ADRs/007-git-coauthorship-convention.md):** Co-author trailers on all git commits.
- **[ADR 008: Spanish User-Facing UI](../ADRs/008-spanish-user-facing-ui.md):** User-facing terminology in natural Spanish.
- **[ADR 011: Table QR Codes & Public Ordering Landing](../ADRs/011-table-qr-codes-and-public-ordering-landing.md):** Integration with table QR codes and digital ordering.
- **[ADR 012: Custom Company Public Links & Slug Management](../ADRs/012-custom-company-public-links-and-slug-management.md):** Architectural specification for slug management and public link resolution.

---

## 3. Requirements

### Functional Requirements
1. **Slug Configuration in Company Settings:**
   - In `TenantSettingsView.tsx`, display the "Configuración de Página Pública" card with star icon.
   - Field "URL de la Tienda": domain prefix `${origin}/`, input `[companyTag]`, and suffix `/landing`.
   - Client-side validation: only lowercase letters, numbers, and hyphens (`/[^a-z0-9-]/g`).
   - Official URL display banner in emerald styling with live copy-to-clipboard button and toast feedback.
2. **Dedicated Public Links Page (`PublicLinksManagementView.tsx`):**
   - Route `/dashboard/public-links` accessible to `admin` and `superadmin`.
   - Displays company link card for the current tenant or a table of all platform companies for superadmin.
   - Shows Company Name, slug, official full URL, and QR code preview trigger.
   - Quick actions: Copy link, Open in new tab, and Edit Slug.
3. **Public Route Resolution:**
   - Support `/:companyTag/landing`, `/landing/:companyTag`, and `/menu/:companyId`.
   - `fetchCompanyBySlugOrId` in `companyService.ts` looks up company by ID first, then falls back to `companyTag`/`slug` query.
4. **Table QR Integration:**
   - In `TableQRGeneratorModal.tsx`, construct table URLs using `company.companyTag || company.id`.

---

## 4. Phased Task Checklist

### Phase 1: Planning & Architecture (Commit Before Implementation)
- [x] Draft ADR 012: Custom Company Public Links & Slug Management
- [x] Draft Plan 015 and update `docs/plans/README.md`
- [x] Commit ADR 012 and Plan 015 to Git with ADR 007 co-author

### Phase 2: Domain & Service Support
- [x] Extend `Company` interface in `src/types/company.ts` with `companyTag`, `slug`, and `website`
- [x] Add `fetchCompanyBySlugOrId` and `updateCompanySlug` in `src/services/companyService.ts`

### Phase 3: Tenant Settings Public URL Card
- [x] Add "Configuración de Página Pública" section in `src/views/tenant/TenantSettingsView.tsx`
- [x] Wire slug sanitization, official URL banner, and copy button

### Phase 4: Dedicated Public Links Management View
- [x] Create `src/views/admin/PublicLinksManagementView.tsx`
- [x] Add route `/dashboard/public-links` in `src/App.tsx`
- [x] Add navigation entry "Páginas y Enlaces Web" in `src/layouts/DashboardLayout.tsx`

### Phase 5: Routing & QR Code Integration
- [x] Update `src/views/public/PublicMenuView.tsx` to resolve by slug or ID
- [x] Register `/:companyTag/landing` and `/landing/:companyTag` routes in `src/App.tsx`
- [x] Update `TableQRGeneratorModal.tsx` and `OrdersView.tsx` to pass and use custom slug

### Phase 6: Verification & Git Delivery
- [x] Run `npm run build` to verify 0 errors
- [x] Update Plan 015 execution log
- [x] Commit implementation and push to `origin/master`

---

## 5. Execution Log / What Was Done

### 2026-11-23 — Implementation Record
1. **Domain Model & Services:**
   - Extended `Company` interface in `src/types/company.ts` with `slug`, `companyTag`, and `website`.
   - Added `fetchCompanyBySlugOrId` in `src/services/companyService.ts` to resolve establishments by document ID or indexed `companyTag`/`slug`.
   - Updated `updateCompanyProfile` to persist slug and generated website URL.
2. **Tenant Settings Public URL Card (`TenantSettingsView.tsx`):**
   - Implemented "Configuración de Página Pública" card matching the user's provided screenshot.
   - Built store URL input with domain prefix and `/landing` suffix.
   - Added real-time slug sanitization (lowercase alphanumeric and hyphens).
   - Added emerald official link banner with one-click copy and test button.
3. **Dedicated Management View (`PublicLinksManagementView.tsx`):**
   - Built dedicated page at `/dashboard/public-links` ("Páginas y Enlaces Web").
   - For tenant admins: direct URL editor, live general link card, sample table links, and QR generator trigger.
   - For superadmins: platform-wide table displaying all registered companies, their configured slugs, full URLs, copy/open buttons, quick slug editor modal, and table QR triggers.
4. **Navigation & Dynamic Routing:**
   - Added sidebar navigation link "Páginas y Enlaces Web" in `DashboardLayout.tsx`.
   - Registered `/dashboard/public-links` in `App.tsx`.
   - Registered public routes `/:companyTag/landing` and `/landing/:companyTag` alongside `/menu/:companyId`.
   - Updated `TableQRGeneratorModal.tsx` and `OrdersView.tsx` to encode customized slugs in table QR codes.
5. **Verification & Delivery:**
   - Verified clean production build with `npm run build` (0 TypeScript / Vite errors).
   - Pushed all changes to `origin/master` with ADR 007 co-author trailer.

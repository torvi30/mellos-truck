# Plan 009: Display Company Name Across All Tenant Views & Platform Layouts

- **Plan ID:** `009-display-company-name-across-platform`
- **Status:** `Completed`
- **Creation Date:** 2026-11-12
- **Last Updated:** 2026-11-12

---

## 1. Context & Objectives

### Context
Previously, several sections of the UI (the sidebar badge, the top navbar context pill, the overview banner, settings, user profile, and employee workspace) rendered the raw tenant identifier (e.g., `comp_1`, `comp_2`) rather than the human-readable company name (e.g., `Los Pollos Hermanos hh`). Users expect to see the authentic company name clearly presented everywhere tenant information is shown.

### Objectives
1. **Dynamic Company Name Resolution:**
   - Integrate `useCompany(user?.companyId || null)` to fetch and cache company metadata directly via TanStack Query from `/companies/{companyId}`.
2. **Layout Level Updates (`DashboardLayout`):**
   - In the sidebar `Scope / Tenant` card: replace `Company: comp_X` with the company's real name (e.g. `Company: Los Pollos Hermanos hh`), displaying the ID as a subtle secondary label.
   - In the top navigation context pill: replace `Tenant [comp_X]` with `Tenant: <Company Name>` with `[comp_X]` secondary tag.
   - In the mobile header: display the tenant company name if available.
3. **View Level Updates:**
   - `OverviewView.tsx`: Display company name in the welcome message and the "Tenant Scope" statistic card.
   - `AdminDashboardView.tsx`: Display company name in the page header subtitle and team member provisioning modal description.
   - `TenantSettingsView.tsx`: Display company name in header subtitle, breadcrumb/context banners, and summary cards.
   - `UserProfileView.tsx`: Display company name in the "Assigned Tenant" card.
   - `EmployeeWorkspaceView.tsx`: Display company name in the workspace banner and assigned company card.
4. **Resilience & Fallbacks:**
   - Provide clean fallback to `user.companyId` while the query is loading or if the company name is not yet defined.

---

## 2. Architectural Decisions & ADR References

- **Relevant ADRs:**
  - [ADR 001: Frontend Framework and State Management](../ADRs/001-stack-and-architecture.md) (TanStack Query for server state caching)
  - [ADR 002: Client-Side Multi-Tenancy Architecture](../ADRs/002-client-side-multitenancy.md) (Direct Firestore lookup to `/companies`)
  - [ADR 004: Language Conventions](../ADRs/004-language-conventions.md) (English code, types, comments, and plans)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)

---

## 3. Requirements

### 3.1 Functional Requirements
- Any tenant user (admin or standard user) assigned to a company sees the actual company name throughout the entire app.
- When an administrator modifies the company name in `TenantSettingsView`, TanStack Query invalidation immediately updates the company name across the sidebar, header, and active views without requiring a page reload.

### 3.2 Non-Functional Requirements
- Zero duplicate network calls: TanStack Query's `staleTime` and deduplication ensure `/companies/{companyId}` is fetched once and shared across components.
- Strict TypeScript typing with zero `any`.
- English code and comments.

---

## 4. Implementation Task Breakdown

### Phase 1: Layout Updates
- [x] **1.1** In `src/layouts/DashboardLayout.tsx`, call `useCompany(user?.companyId || null)`.
- [x] **1.2** Update sidebar tenant scope card to show company name.
- [x] **1.3** Update top desktop header context pill to show company name.
- [x] **1.4** Update mobile header brand text to show company name when authenticated.

### Phase 2: Tenant & Overview Views Updates
- [x] **2.1** In `src/views/dashboard/OverviewView.tsx`, call `useCompany` and update welcome banner and Tenant Scope card.
- [x] **2.2** In `src/views/tenant/AdminDashboardView.tsx`, call `useCompany` and update subtitle and modal description.
- [x] **2.3** In `src/views/tenant/TenantSettingsView.tsx`, enhance company name display in subtitle, summary card, and backup export info.
- [x] **2.4** In `src/views/user/UserProfileView.tsx`, call `useCompany` and display company name in Assigned Tenant card.
- [x] **2.5** In `src/views/tenant/EmployeeWorkspaceView.tsx`, call `useCompany` and display company name in header and workspace cards.

### Phase 3: Verification & Execution Record
- [x] **3.1** Run `npm run build` and `npm run lint`.
- [x] **3.2** Verify reactive updates when company name is edited.
- [x] **3.3** Complete Execution Log and update `docs/plans/README.md`.

---

## 5. Security & Verification Checklist
- [x] Multi-tenancy isolation remains completely uncompromised.
- [x] Build passes with zero errors and zero warnings (`npm run build` & `oxlint`).

---

## 6. Execution Log (What Was Done)
1. **Layout Integration (`DashboardLayout.tsx`):**
   - Connected `useCompany(user?.companyId || null)` hook to retrieve tenant metadata directly from Firestore via cached TanStack Query.
   - Updated the sidebar's `Scope / Tenant` card to feature the official company name (e.g. `Los Pollos Hermanos hh`) with the ID `[comp_2]` as a discreet secondary identifier.
   - Updated the top desktop navbar context badge to display `Company: <Company Name> [ID]`.
   - Updated the mobile header banner to show the tenant company name.
2. **Overview View (`OverviewView.tsx`):**
   - Updated welcome banner subtitle to display the company name (`within <Company Name> (comp_X)`).
   - Updated the "Tenant Scope" card to display the company name instead of the raw database ID.
3. **Tenant Administration View (`AdminDashboardView.tsx`):**
   - Updated header subtitle: `Manage users strictly within <Company Name> (comp_X)`.
   - Updated multi-tenancy security banner and modal description for adding tenant members.
4. **Tenant Settings View (`TenantSettingsView.tsx`):**
   - Updated subtitle, direct isolation banner, and tenant summary card to display the actual company name.
5. **User Profile View (`UserProfileView.tsx`):**
   - Updated the "Assigned Tenant / Company" card to show the company name with tenant ID.
6. **Employee Workspace (`EmployeeWorkspaceView.tsx`):**
   - Updated subtitle, "Assigned Company" card, and operational capabilities description to reference the company name.
7. **Verification:**
   - Ran `npm run build` (`tsc -b && vite build`) -> zero errors.
   - Ran `npm run lint` (`oxlint`) -> 0 warnings, 0 errors across 38 files.
   - Updated `docs/plans/README.md` cataloging Plan 009 as `Completed`.

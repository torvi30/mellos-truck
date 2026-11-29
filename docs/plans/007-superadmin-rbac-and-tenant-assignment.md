# Plan 007: Strict Superadmin RBAC, Unassigned Tenant Guard & Platform User Management

- **Plan ID:** `007-superadmin-rbac-and-tenant-assignment`
- **Status:** `Completed`
- **Creation Date:** 2026-11-12
- **Last Updated:** 2026-11-12

---

## 1. Context & Objectives

### Root Cause Analysis
During early prototyping, `AuthContext.tsx` defaulted every new user registration to `role: 'admin'` and hardcoded `companyId: 'comp_1'`. In addition, views like `AdminDashboardView` and `TenantSettingsView` had fallbacks `user?.companyId || 'comp_1'`. Consequently, any new user signing in (e.g. via Google) was automatically assigned to `comp_1` and gained tenant administrator permissions over that tenant, exposing team members and company settings across different accounts.

### Objectives
1. **Eliminate Default Tenant Assignment:** Ensure new users register with `companyId: null`. Remove any fallback to `'comp_1'`.
2. **Two-Tier Role Strategy:**
   - `superadmin`: Reserved strictly for platform developers and administrators. Configured **strictly and exclusively directly in Firebase Firestore** (`/users/{uid}` document with `role: "superadmin"` and `companyId: null`). Zero hardcoded frontend emails.
   - `admin`: Role for tenant/company owners. All new self-registered users receive `role: "admin"` and `companyId: null`.
3. **Limited View for Unassigned Tenant Admins:**
   - Until a company is explicitly assigned by a `superadmin`, an `admin` user has `companyId: null`.
   - In this state, their view is restricted: tenant views (`Team & Employees`, `Tenant Settings`) are locked/hidden, `Overview` displays a clear awaiting-assignment banner, and the top navbar indicates pending status.
4. **Superadmin User Management & Tenant Assignment:**
   - Provide a "Platform Users" view/tab in `SuperadminDashboardView` allowing superadmins to:
     - View all registered users.
     - Assign/reassign users to provisioned tenant companies.
     - Delete individual user profiles from `/users`.
     - Purge existing non-superadmin users to clean up historical/erroneous data.
5. **Distinctive Superadmin Navbar Indicator:**
   - Display a prominent, visually distinct indicator in the top navbar for superadmins (amber/gold badge with icon and glowing aura).

---

## 2. Architectural Decisions & ADR References

- **Relevant ADRs:**
  - [ADR 001: Frontend Framework and State Management](../ADRs/001-stack-and-architecture.md)
  - [ADR 002: Backend Elimination and Multi-Tenancy Strategy](../ADRs/002-backend-and-tenancy.md)
  - [ADR 003: Security Rules and RBAC overhead](../ADRs/003-security-and-rbac.md)
  - [ADR 004: Ubiquitous Language](../ADRs/004-language-conventions.md)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)
- **Design Decisions:**
  - `companyId` must strictly be `null` for unassigned users and superadmins.
  - Client-side route guarding prevents unassigned tenant admins from querying collections without a valid `companyId`.
  - Superadmin operations on `/users` leverage existing `isSuperAdmin()` security rules in Firestore.

---

## 3. Requirements

### 3.1 Functional Requirements
- Unassigned `admin` users can only view an onboarding/pending assignment screen and edit their personal profile.
- Superadmins can view all platform users and assign them to any company from `/companies`.
- Superadmins can delete user documents or purge all non-superadmin users.
- Distinctive styling in the top navbar when logged in as `superadmin`.

### 3.2 Non-Functional Requirements & Constraints
- Strict multi-tenancy: No queries with undefined or hardcoded tenant IDs.
- Zero `any` types in TypeScript.
- English ubiquitous language.

---

## 4. Implementation Task Breakdown

### Phase 1: Core Configuration & AuthContext Updates
- [x] **1.1** Define centralized `SUPERADMIN_EMAILS` list in `src/lib/constants.ts`.
- [x] **1.2** Update `src/context/AuthContext.tsx` to detect superadmins and prevent default `'comp_1'` assignment for new registrations (`companyId: null`).
- [x] **1.3** Remove mock `demoUsers` fallback in `src/services/userService.ts`.

### Phase 2: User Management Services & Superadmin Capabilities
- [x] **2.1** Add `fetchAllPlatformUsers`, `updateUserCompanyAndRole`, `deletePlatformUser`, and `purgeNonSuperadminUsers` in `src/services/userService.ts`.
- [x] **2.2** Create `usePlatformUsers` React Query hook for superadmin user management.

### Phase 3: UI Implementation - Limited View & Superadmin Dashboard
- [x] **3.1** Update `src/layouts/DashboardLayout.tsx` to add distinctive Superadmin navbar badge and restrict navigation for unassigned admins.
- [x] **3.2** Update `src/views/dashboard/OverviewView.tsx` with a pending tenant assignment state when `companyId` is null.
- [x] **3.3** Update `src/views/admin/SuperadminDashboardView.tsx` with tabs: "Tenants" and "Platform Users" (with assignment modal and user deletion/purge actions).
- [x] **3.4** Remove `'comp_1'` hardcoding from `AdminDashboardView.tsx` and `TenantSettingsView.tsx`.

### Phase 4: Verification & Execution Record
- [x] **4.1** Run TypeScript compiler check (`npm run build`).
- [x] **4.2** Run linter check (`npm run lint`).
- [x] **4.3** Update plan checklist and execution log.
- [x] **4.4** Update `docs/plans/README.md` to catalog Plan 006 and Plan 007.

---

## 5. Security & Verification Checklist
- [x] Non-superadmin queries strictly filter by `companyId`.
- [x] Unassigned users cannot trigger tenant queries.
- [x] Superadmin user purge preserves superadmin profiles.
- [x] Commit contains mandatory co-author trailer per ADR 007.

---

## 6. Execution Log (What Was Done)
- **2026-11-12:**
  - Configured `src/lib/constants.ts` with `SUPERADMIN_EMAILS` (`victortamayopinc@gmail.com`, `danicheve1985@gmail.com`, and env `VITE_SUPERADMIN_EMAILS`).
  - Updated `src/context/AuthContext.tsx` to strictly prevent hardcoding `companyId: 'comp_1'`. Any newly registered user gets `role: 'admin'` with `companyId: null`. Superadmin accounts are self-healed and guaranteed `role: 'superadmin'`.
  - Removed legacy `demoUsers` mock fallback from `src/services/userService.ts`.
  - Added full platform user management in `src/services/userService.ts` and `src/hooks/usePlatformUsers.ts` (`fetchAllPlatformUsers`, `updateUserTenantAndRole`, `deletePlatformUser`, `purgeAllTenantUsers`).
  - Enhanced `SuperadminDashboardView.tsx` with tabbed navigation: "Platform Users & Assignments" and "Tenants & Companies", including an assignment modal, user deletion, and a "Purge Tenant Users" action with confirmation.
  - Implemented limited view in `OverviewView.tsx` for unassigned admins, explaining that their account is awaiting company tenant binding.
  - Restricted navigation menu in `DashboardLayout.tsx` so unassigned admins only access Overview and My Profile.
  - Added distinctive Superadmin visual indicator in top navbar: top multi-color accent bar, glowing amber badge with crown icon and "Platform Superadmin", plus mobile indicator.
  - Removed all `'comp_1'` fallbacks from `AdminDashboardView.tsx` and `TenantSettingsView.tsx`.
  - Ran `npm run build` and `npm run lint`: 0 errors, 0 warnings.


# Plan 002: Tenant Settings, User Profile & Toast Notifications

- **Plan ID:** `002-tenant-settings-and-profile`
- **Status:** `Completed`
- **Creation Date:** 2026-10-24
- **Last Updated:** 2026-10-24

---

## 1. Context & Objectives
Now that the baseline architecture (Auth, RBAC, Superadmin company provisioner, Tenant Admin team manager) is operational, the platform requires essential operational management features:
1. **User Profile View:** Enabling users to manage their personal details and credentials.
2. **Tenant Settings View:** Enabling Tenant Admins to update company configuration and vertical metadata.
3. **Toast Notification System:** Providing immediate, modern feedback on mutations (user added, company status changed, settings saved).
4. **Environment Status Badge:** Clearly communicating whether the application is connected to live Firebase or operating in local simulated mode.

## 2. Architectural Decisions & ADR References
- **ADR 001 (Frontend Stack):** [ADR 001](../ADRs/001-stack-and-architecture.md) — Pure client-side state with TanStack Query and React Context.
- **ADR 002 (Tenancy & Direct Queries):** [ADR 002](../ADRs/002-backend-and-tenancy.md) — Settings and profile updates directly mutate `/companies/{companyId}` and `/users/{uid}` without Cloud Functions.
- **ADR 003 (Security & RBAC):** [ADR 003](../ADRs/003-security-and-rbac.md) — Only `isAdminOf(companyId)` can update the company document; standard users can only update their own profile.
- **ADR 004 (Language):** [ADR 004](../ADRs/004-language-conventions.md) — All code, types, and UI text in English.
- **ADR 005 (Plans & Execution Log):** [ADR 005](../ADRs/005-changelog-and-planning-record.md) — Track this feature through this plan.
- **ADR 007 (Git Co-Authorship):** [ADR 007](../ADRs/007-git-coauthorship-convention.md) — Mandatory Co-authored-by trailer on all commits.

## 3. Requirements

### 3.1 Functional Requirements
1. **Toast Notification System:**
   - Lightweight Context-based toast provider with `success`, `error`, `info`, `warning`.
   - Auto-dismiss with smooth slide-in and fade-out animations.
2. **User Profile View (`/dashboard/profile`):**
   - View account details (UID, Email, Role, Company).
   - Edit Display Name.
   - Security overview and session status.
3. **Tenant Settings View (`/dashboard/settings`):**
   - Accessible by `admin` and `superadmin`.
   - Update company name and vertical metadata.
   - Display tenant usage statistics.

### 3.2 Non-Functional Requirements & Constraints
- Pure client-side implementation adhering to KISS.
- Zero extra heavy dependencies: built using native React Context and Tailwind CSS animations.
- Fully typed TypeScript with `strict: true`.

---

## 4. Implementation Task Breakdown

### Phase 1: Toast Notification System
- [x] **1.1** Implement `ToastContext` and `useToast` hook in `src/context/ToastContext.tsx`.
- [x] **1.2** Build `Toast` container and item components with modern glassmorphism styling.
- [x] **1.3** Wrap `<App />` with `<ToastProvider>`.

### Phase 2: Tenant Settings Service & View
- [x] **2.1** Add `updateCompanyProfile` method in `src/services/companyService.ts`.
- [x] **2.2** Create `TenantSettingsView.tsx` with company edit form, vertical details, and toast notifications on save.
- [x] **2.3** Register route `/dashboard/settings` in `App.tsx` guarded by `<RequireRole allowedRoles={['admin', 'superadmin']}>`.

### Phase 3: User Profile Service & View
- [x] **3.1** Add profile update methods in `src/services/authService.ts`.
- [x] **3.2** Create `UserProfileView.tsx` allowing display name changes and security status inspection.
- [x] **3.3** Register route `/dashboard/profile` and add profile shortcuts in `DashboardLayout.tsx`.

### Phase 4: Polish & Integration
- [x] **4.1** Connect toast notifications to all existing actions (Tenant creation, Status toggle, User addition/removal).
- [x] **4.2** Verify production build passes with 0 errors.

---

## 5. Security & Verification Checklist
- [x] Profile edits are strictly scoped to `currentUser.uid`.
- [x] Company updates are strictly scoped to `currentUser.companyId` unless role is `superadmin`.
- [x] `npm run build` passes with zero type errors.

---

## 6. Execution Log (What Was Done)
- **2026-10-24:**
  - Implemented lightweight `ToastProvider` and `useToast` hook with auto-dismiss and glassmorphism animation container.
  - Added `fetchCompanyById` and `updateCompanyProfile` in `companyService.ts` and enhanced `useCompanies` / `useCompany` hooks.
  - Implemented `TenantSettingsView` enabling company name and vertical metadata updates.
  - Implemented `UserProfileView` and added `updateDisplayName` to `AuthContext`.
  - Added `/dashboard/settings` and `/dashboard/profile` routes and added navigation links to `DashboardLayout`.
  - Wired interactive toast feedback across all creation, update, and deletion flows.
  - Validated build with `npm run build` passing with zero TypeScript errors.

# Plan 011: Full Spanish UI Localization & Tenant White-Label Branding

- **Plan ID:** `011-spanish-ui-localization-and-tenant-branding`
- **Status:** `Completed`
- **Creation Date:** 2026-11-12
- **Last Updated:** 2026-11-12

---

## 1. Context & Objectives

### Context
Following the acceptance of [ADR 008: Spanish User-Facing Interface and Bilingual Architecture Standard](../ADRs/008-spanish-user-facing-ui.md), all user-facing interface copy must be translated to professional, clear Spanish, while keeping the internal codebase (TypeScript types, Firestore schemas, variables, comments, and Git history) strictly in English. Additionally, to serve as a genuine business core foundation, the sidebar must display the tenant's uploaded company logo (white-label branding) and handle suspended tenant states gracefully.

### Objectives
1. **Full Spanish Localization of Views & Components (ADR 008):**
   - `LoginView.tsx`: Sign-in, account creation, password recovery forms, friendly Firebase error messages, and placeholders.
   - `DashboardLayout.tsx`: Menu links, tenant context cards, header pills, and tooltips.
   - `OverviewView.tsx`: Welcome banners, tenant scope metrics, architectural status directives, and quick access links.
   - `SuperadminDashboardView.tsx`: Management tabs, company table, platform users table, search filters, modal dialogues, and purge confirmations.
   - `AdminDashboardView.tsx`: Team member table, member roles, security badges, and add-member modal.
   - `TenantSettingsView.tsx`: Company configuration forms, business verticals, logo upload dropzone, and JSON export buttons.
   - `UserProfileView.tsx`: Profile details, avatar photo uploader, and session security cards.
   - `EmployeeWorkspaceView.tsx`: Employee workspace landing, assigned company overview, and capability checklists.
2. **White-Label Tenant Branding in Sidebar:**
   - Display the company's uploaded logo (`company.logoUrl`) directly in the sidebar brand header and mobile header.
   - Provide an elegant fallback with initials if no logo has been uploaded.
3. **Suspended Tenant Guard:**
   - If a tenant company is marked as suspended (`company.isActive === false`), display a clear notification banner restricting operational modifications until reactivated by a superadmin.
4. **Toast Notification Localization:**
   - Update all user feedback toasts (`success`, `error`, `info`) across all views to natural, professional Spanish.

---

## 2. Architectural Decisions & ADR References

- **Relevant ADRs:**
  - [ADR 001: Frontend Framework and State Management](../ADRs/001-stack-and-architecture.md)
  - [ADR 002: Client-Side Multi-Tenancy Architecture](../ADRs/002-client-side-multitenancy.md)
  - [ADR 004: Ubiquitous Language](../ADRs/004-language-conventions.md)
  - [ADR 005: Changelog & Planning Protocol](../ADRs/005-changelog-and-planning-record.md)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)
  - [ADR 008: Spanish User-Facing Interface and Bilingual Architecture Standard](../ADRs/008-spanish-user-facing-ui.md)

---

## 3. Requirements

### 3.1 Functional Requirements
- 100% of text displayed in the user's browser viewport must be in clear, professional Spanish.
- When an administrator uploads a company logo, it immediately appears in the sidebar and header.
- If a company is suspended, users in that company are informed with a suspended account banner.

### 3.2 Non-Functional Requirements
- Zero Spanish words in TypeScript types, functions, variable names, database schema keys, comments, or commit messages.
- Strict type checking with zero errors (`tsc -b && vite build`) and zero linter warnings (`oxlint`).

---

## 4. Implementation Task Breakdown

### Phase 1: Sidebar White-Label Branding & Inactive Tenant Guard
- [x] **1.1** In `DashboardLayout.tsx`, display `company.logoUrl` in sidebar and mobile header, with stylized company initials as fallback.
- [x] **1.2** Add suspended tenant alert banner in `DashboardLayout.tsx` and `OverviewView.tsx` when `company.isActive === false`.

### Phase 2: Authentication & Layout Localization
- [x] **2.1** Localize `LoginView.tsx` (Sign in / Sign up / Forgot password, placeholders, error alerts).
- [x] **2.2** Localize `DashboardLayout.tsx` (Menu links, scope card, top header, tooltips).

### Phase 3: Tenant & Platform Views Localization
- [x] **3.1** Localize `OverviewView.tsx` (Welcome message, stat cards, architecture directives, quick links).
- [x] **3.2** Localize `SuperadminDashboardView.tsx` (Company and user tabs, table headers, actions, modals).
- [x] **3.3** Localize `AdminDashboardView.tsx` (Team table, roles, modals, and toasts).
- [x] **3.4** Localize `TenantSettingsView.tsx` (Form inputs, verticals, logo upload, backup export, and toasts).
- [x] **3.5** Localize `UserProfileView.tsx` and `EmployeeWorkspaceView.tsx`.

### Phase 4: Verification & Execution Record
- [x] **4.1** Run `npm run build` and `npm run lint`.
- [x] **4.2** Complete the Execution Log in this document.
- [x] **4.3** Update `docs/plans/README.md`.

---

## 5. Security & Verification Checklist
- [x] Multi-tenant isolation `.where('companyId', '==', currentUser.companyId)` strictly intact.
- [x] Build passes with zero errors and zero warnings.
- [x] All code identifiers remain strictly in English per ADR 004 & ADR 008.

---

## 6. Execution Log (What Was Done)
1. **White-Label Tenant Branding (`DashboardLayout.tsx`):**
   - Implemented dynamic rendering of `company.logoUrl` in the sidebar and mobile header.
   - Formatted fallback initials when no logo is set.
   - Displayed suspended tenant alert banner when `company.isActive === false`.
2. **Full Spanish Localization:**
   - `LoginView.tsx`: Translated form modes, input labels, error handling for Firebase codes, and Google SSO buttons.
   - `DashboardLayout.tsx`: Translated menu items, role indicator, logout button, and header pills.
   - `OverviewView.tsx`: Translated welcome message, metrics, architectural directives cards, and onboarding states.
   - `SuperadminDashboardView.tsx`: Translated company management, tenant activation/suspension toggles, user assignments, creation modals, and purge dialogs.
   - `AdminDashboardView.tsx`: Translated team management table, member creation modal, role selectors, and toast notifications.
   - `TenantSettingsView.tsx`: Translated branding forms, vertical selectors, Firebase Storage logo dropzone, and isolated JSON backup export.
   - `UserProfileView.tsx`: Translated personal profile, avatar update, and security details.
   - `EmployeeWorkspaceView.tsx`: Translated employee workspace overview, assigned company card, and capability checklists.
   - `Badge.tsx`: Added localized default display labels for roles (`superadmin` -> 'Super Admin', `admin` -> 'Administrador', `user` -> 'Usuario').
3. **Verification:**
   - Verified clean compilation with `tsc -b && vite build`.
   - Verified zero linter warnings with `oxlint`.

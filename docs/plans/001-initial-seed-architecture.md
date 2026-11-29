# Plan 001: Initial Core Seed Architecture & Multi-Tenant Setup

- **Plan ID:** `001-initial-seed-architecture`
- **Status:** `Completed`
- **Creation Date:** 2026-10-24
- **Last Updated:** 2026-10-24

---

## 1. Context & Objectives
Build the initial foundational architecture for the Multi-Tenant SaaS Core Seed.
This boilerplate serves as the clean, highly scalable template that will be cloned across diverse business verticals (e.g., Real Estate, Restaurants, Car Rentals).

The primary objective is to implement a rock-solid, zero-backend, client-side SPA with Firebase Auth and Firestore that enforces strict tenant isolation without recurring backend costs.

## 2. Architectural Decisions & ADR References
- **ADR 001 (Frontend Stack):** [ADR 001](../ADRs/001-stack-and-architecture.md) — React (SPA) + Vite + TypeScript + Tailwind CSS + TanStack Query.
- **ADR 002 (Tenancy & Backend Elimination):** [ADR 002](../ADRs/002-backend-and-tenancy.md) — Root collections (`/companies`, `/users`) with `companyId` foreign key. No Cloud Functions.
- **ADR 003 (Security & RBAC):** [ADR 003](../ADRs/003-security-and-rbac.md) — Client-side queries filtered by tenant; `firestore.rules` performs dynamic lookup on `/users/$(request.auth.uid)`.
- **ADR 004 (Language):** [ADR 004](../ADRs/004-language-conventions.md) — All code, types, comments, commits, and documentation strictly in English.
- **ADR 005 (Changelog & Plans):** [ADR 005](../ADRs/005-changelog-and-planning-record.md) — Living plans and historical changelogs maintained per feature in `docs/plans/`.
- **ADR 006 (Deferred Rules):** [ADR 006](../ADRs/006-deferred-security-rules.md) — Base security rules protect `/companies` and `/users`. Domain-specific collections are deferred until vertical implementation.

## 3. Requirements

### 3.1 Functional Requirements
1. **Authentication:**
   - Email/password authentication and Google OAuth provider.
   - Closed registration system: users cannot sign up publicly.
   - Session tracking via Firebase `onAuthStateChanged`.
   - Hydrate authenticated user session with Firestore user profile (`role`, `companyId`).
2. **Authorization & RBAC:**
   - Three hierarchical roles: `superadmin`, `admin`, `user`.
   - `superadmin`: Access to global company management (cross-tenant).
   - `admin`: Restricted to own company (`companyId`), can manage company employees.
   - `user`: Restricted standard tenant user.
   - Protected routes with role guard components (`<ProtectedRoute>`, `<RequireRole>`).
3. **Data Tenancy:**
   - `/companies` collection for tenant metadata.
   - `/users` collection for user profile and tenant binding.
   - Non-superadmin queries strictly filter by `companyId`.
4. **User Interface:**
   - Clean, professional Tailwind UI layout with Sidebar, Header, User Profile badge, and Logout.
   - Reusable UI primitives: Button, Input, Card, Modal, Spinner/Loader, Alert.
   - Dedicated views: Login, Superadmin Company Dashboard, Admin Tenant Dashboard, Profile.

### 3.2 Non-Functional Requirements & Constraints
- **Zero Backend Cost:** Operates 100% within Firebase Free Tier (Spark Plan).
- **Type Safety:** 100% TypeScript coverage with strict compiler checks, zero implicit `any`.
- **Asynchronous State:** TanStack Query handles caching, stale times, and refetching.
- **Code Cleanliness:** Production-ready components, clear separation of concerns (`/components`, `/hooks`, `/services`, `/types`, `/views`, `/layouts`).

---

## 4. Implementation Task Breakdown

### Phase 1: Core Infrastructure & Scaffolding
- [x] **1.1** Initialize Vite + React + TypeScript project in current workspace.
- [x] **1.2** Install and configure Tailwind CSS & PostCSS with standard design tokens.
- [x] **1.3** Configure path aliases (`@/*` pointing to `src/*`) in `tsconfig.json`, `tsconfig.app.json`, and `vite.config.ts`.
- [x] **1.4** Configure Firebase SDK client (`src/lib/firebase.ts`) reading typed environment variables from `.env`.
- [x] **1.5** Create baseline `firestore.rules` adhering to ADR 003 for `/companies` and `/users`.

### Phase 2: Domain Types, Services & Authentication Layer
- [x] **2.1** Define TypeScript domain models in `src/types/auth.ts` and `src/types/company.ts` (`Company`, `UserProfile`, `Role`).
- [x] **2.2** Build core UI primitive components (`Button`, `Input`, `Card`, `Spinner`, `Badge`) in `src/components/ui/`.
- [x] **2.3** Implement Firebase auth service wrappers (`signInWithEmail`, `signInWithGoogle`, `signOutUser`).
- [x] **2.4** Implement `AuthContext` and custom hook `useAuth()` to manage auth lifecycle, user session, and Firestore profile synchronization.
- [x] **2.5** Build the Login View (`src/views/auth/LoginView.tsx`) with Email/Password form and Google OAuth button.

### Phase 3: Routing, Layout & Server State
- [x] **3.1** Install and configure TanStack Query (`<QueryClientProvider>`) with sensible cache/stale defaults.
- [x] **3.2** Set up React Router DOM with route configuration.
- [x] **3.3** Implement `<ProtectedRoute>` (authenticates session) and `<RequireRole>` (checks RBAC against active user profile).
- [x] **3.4** Create the Dashboard Layout (`src/layouts/DashboardLayout.tsx`) with Sidebar navigation, dynamic header, and user profile/logout actions.

### Phase 4: Tenancy Modules & Dashboards
- [x] **4.1** **Superadmin Module:**
  - Create `useCompanies` query hook to list, create, and toggle companies.
  - Build `SuperadminDashboardView` allowing creation of new companies and assigning their initial Admin.
- [x] **4.2** **Admin Module:**
  - Create `useCompanyUsers` query hook strictly filtered by `.where('companyId', '==', currentUser.companyId)`.
  - Build `AdminDashboardView` allowing tenant admins to manage team members.
- [x] **4.3** **Standard User View / Fallback:**
  - Standard employee landing view displaying company profile and assigned access.

---

## 5. Security & Verification Checklist
- [x] All Firestore read/write operations for tenant resources enforce `.where('companyId', '==', currentUser.companyId)`.
- [x] No unauthenticated or public sign-ups are allowed.
- [x] `firestore.rules` enforces authorization checks against `/users/$(request.auth.uid)`.
- [x] Environment variables validated via schema or strongly typed wrapper.
- [x] Production build passes (`npm run build` with 0 type errors).

---

## 6. Execution Log (What Was Done)
- **2026-10-24:**
  - Initial planning document migrated and structured according to standard plan template.
  - Initialized React 19 + TypeScript + Vite project with path alias `@/*`.
  - Installed and configured Tailwind CSS v4, Lucide icons, clsx, and tailwind-merge.
  - Configured `src/lib/firebase.ts` with fallback support for local demo testing and `firestore.rules` adhering to ADR 002/003.
  - Built core UI primitives in `src/components/ui/` (`Button`, `Input`, `Card`, `Spinner`, `Badge`, `Modal`).
  - Implemented Auth layer: `authService.ts`, `AuthContext.tsx`, `useAuth.ts`, and `LoginView.tsx` with quick-switch demo accounts.
  - Configured TanStack Query provider and React Router DOM in `src/App.tsx`.
  - Implemented route protection with `<ProtectedRoute>` and RBAC guards with `<RequireRole>`.
  - Implemented Superadmin module: `useCompanies` and `SuperadminDashboardView` with tenant creation modal.
  - Implemented Tenant Admin module: `useCompanyUsers` enforcing `.where('companyId', '==', currentUser.companyId)` and `AdminDashboardView`.
  - Implemented standard employee workspace `EmployeeWorkspaceView`.
  - Verified compilation with `npm run build` (zero type errors) and validated local server on port 5173.

# Plan 025: Superadmin Global Company Switcher in Top Navigation

## 1. Objectives & Context
Platform Superadmins oversee multiple tenant establishments across the platform.
Currently, when logged in as `superadmin`:
- The top navigation bar in `DashboardLayout.tsx` renders a static badge: `Contexto: 👑 Panel Superadmin (Global)`.
- Because `user.companyId` is `null` for superadmins by default, operational and public links views (Orders, Tables, Menu, Cash, Public Links, Settings) do not automatically bind to a specific tenant unless individually overridden.
- To inspect or operate a particular company's bar, menu, or links, the superadmin had to manually navigate to the companies table, select a company, or lacked a fast way to switch contexts.

The user explicitly requested:
> *"quiero que aparezcA ACA para pasar facil de empresa porfavor osea que salgan ahi las empresas para mirar como estaan o para pasar facil de empresa"*
> (Referring to the "Contexto:" top bar area in `DashboardLayout.tsx`).

## 2. Architectural Decisions & ADR References
- **ADR 002 & ADR 007 (Multi-Tenancy Isolation & Superadmin Role)**:
  - Superadmins possess global permissions across all `/companies`, `/users`, `/orders`, and related collections.
  - Adding `switchSuperadminCompany(companyId: string | null)` allows superadmins to actively switch their tenant context in-memory and persist it across reloads in `localStorage` (`saas_superadmin_active_company`).
  - When `companyId` is selected, all tenant-scoped hooks (`useOrders`, `useTables`, `useMenu`, `useCash`, `useCompany`, `PublicLinksManagementView`) instantly bind to that establishment.
  - Selecting "👑 Panel Superadmin (Global / Todas)" resets `companyId` to `null` for global platform control.

## 3. Requirements
- Add `switchSuperadminCompany: (companyId: string | null) => void` in `AuthContextType` and `AuthContext.tsx`.
- Initialize superadmin `companyId` from `localStorage.getItem('saas_superadmin_active_company')` on login/startup.
- In `DashboardLayout.tsx`, replace the static superadmin context badge in the top navbar and mobile header with an interactive **Company Switcher Dropdown**:
  - Displays all active companies from `useCompanies()`.
  - Default option: `👑 Control Global (Todas las Empresas)`.
  - Company options: `🏢 [Company Name] (@[slug/tag])`.
  - Stylized with theme support (amber accent for superadmin, clean dark/light mode styles).
- Ensure TanStack Query cache invalidates or updates when switching companies.
- Verify full TypeScript compilation and Vite build with 0 errors.

## 4. Phased Task Checklist
- [x] Phase 1: Update `AuthContext.tsx` and `types/auth.ts` with `switchSuperadminCompany` and localStorage persistence.
- [x] Phase 2: Implement the interactive Company Switcher Dropdown in `DashboardLayout.tsx` (top navbar, mobile header, and sidebar card).
- [x] Phase 3: Enhance `PublicLinksManagementView.tsx` with active company indicator and direct 1-click switcher buttons.
- [x] Phase 4: Verify TypeScript compilation (`npx tsc -b`), Vite build (`npm run build`), and oxlint (`npm run lint`).
- [x] Phase 5: Commit changes with mandatory co-author trailer and document execution log.

## 5. Execution Log / Record of What Was Done
1. **Auth Context Expansion (`src/types/auth.ts` & `src/context/AuthContext.tsx`)**:
   - Added `switchSuperadminCompany: (companyId: string | null) => void` to `AuthContextType`.
   - Initialized superadmin active company state from `localStorage.getItem('saas_superadmin_active_company')` upon session restore.
   - Implemented `switchSuperadminCompany(companyId)` to persist selection in `localStorage` and update `user.companyId` in memory without mutating the superadmin's root profile in Firestore.
   - Cleared `saas_superadmin_active_company` in `logout()`.

2. **Top Navigation Company Switcher (`src/layouts/DashboardLayout.tsx`)**:
   - Replaced static `Contexto: 👑 Panel Superadmin (Global)` badge in the desktop top navbar with an interactive, responsive `<select>` dropdown selector.
   - Added `👑 Panel Superadmin (Global / Todas)` option (`value=""`) and mapped all active platform companies (`🏢 [Name] (@[tag])`).
   - Styled with contextual amber/indigo accents, `Crown` / `Building2` icon prefixes, and a quick "Restablecer Global" reset button when an establishment is selected.
   - Added mobile top header switcher and enhanced sidebar tenant context card so superadmins can switch context seamlessly across all device formats.
   - Updated sidebar brand header to dynamically reflect the selected tenant name or fallback to "SaaS Core Platform (Control Global)".

3. **Public Links Directory Integration (`src/views/admin/PublicLinksManagementView.tsx`)**:
   - Integrated `switchSuperadminCompany` into the company directory table.
   - Highlighted active establishment row with an amber background and a `👑 Activa` badge.
   - Added a 1-click "Seleccionar" / "👑 Activa" action button directly in each company table row.

4. **Verification**:
   - `npx tsc -b && npm run build` passed with zero errors.
   - `npm run lint` (`oxlint`) passed with zero errors across 64 files.

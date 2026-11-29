# Plan 010: Centralized Superadmin Configuration & Partner Access

- **Plan ID:** `010-partner-superadmin-access`
- **Status:** `Completed`
- **Creation Date:** 2026-11-12
- **Last Updated:** 2026-11-12

---

## 1. Context & Objectives

### Context
Platform superadmin privileges were hardcoded to Victor Tamayo's account. The platform partner, Daniel Buitrago (`danielb.alzate1@gmail.com`), requires full platform Superadmin privileges as well.

### Objectives
1. **Centralized Superadmin Whitelist (`src/lib/constants.ts`):**
   - Define `PLATFORM_SUPERADMIN_EMAILS` and `isPlatformSuperadminEmail` utility function.
   - Include both Victor Tamayo (`victortamayopine@gmail.com`, `victortamayopinc@gmail.com`) and Daniel Buitrago (`danielb.alzate1@gmail.com`).
2. **Auth & Profile Synchronization (`AuthContext.tsx`):**
   - Automatically promote whitelisted superadmins upon sign-in.
   - Prevent demoting whitelisted superadmins to standard tenant admins.
3. **Database Maintenance & Purge Protection (`userService.ts`):**
   - Safeguard all superadmin accounts from automated test user purges.

---

## 2. Architectural Decisions & ADR References

- **Relevant ADRs:**
  - [ADR 003: Cloud Firestore Database Rules & Multi-Tenancy](../ADRs/003-firestore-rules-and-security.md)
  - [ADR 004: Language Conventions](../ADRs/004-language-conventions.md)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)

---

## 3. Requirements

### 3.1 Functional Requirements
- When `danielb.alzate1@gmail.com` signs in, their profile is initialized or promoted with `role: 'superadmin'` and `companyId: null`.
- They gain full global access to Platform Tenants & Users (`/dashboard/companies`) and the top superadmin navbar banner.
- Automated purge processes will never delete Daniel's superadmin account.

---

## 4. Implementation Task Breakdown

- [x] **1.1** Create `src/lib/constants.ts` with `PLATFORM_SUPERADMIN_EMAILS` and `isPlatformSuperadminEmail`.
- [x] **1.2** Update `src/context/AuthContext.tsx` to use `isPlatformSuperadminEmail`.
- [x] **1.3** Update `src/services/userService.ts` `purgeAllTenantUsers` to preserve all whitelisted superadmin accounts.
- [x] **1.4** Run `npm run build` and `npm run lint`.
- [x] **1.5** Update `docs/plans/README.md`.

---

## 5. Execution Log (What Was Done)
1. Created `src/lib/constants.ts` holding `PLATFORM_SUPERADMIN_EMAILS` including `victortamayopine@gmail.com`, `victortamayopinc@gmail.com`, and `danielb.alzate1@gmail.com`.
2. Refactored `AuthContext.tsx` to automatically assign `role: 'superadmin'` and `companyId: null` to whitelisted superadmins upon authentication.
3. Updated `userService.ts` to ensure `purgeAllTenantUsers` never removes whitelisted superadmin accounts.
4. Verified compilation and linting: `npm run build` passed with zero errors, `oxlint` found zero warnings/errors.


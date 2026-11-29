# Plan 003: Core Architectural Enhancements & Scalability Utilities

- **Plan ID:** `003-architectural-enhancements`
- **Status:** `Completed`
- **Creation Date:** 2026-10-24
- **Last Updated:** 2026-10-24

---

## 1. Context & Objectives
To solidify the SaaS Core as an enterprise-grade seed repository ready to be cloned into any industry vertical, we need core developer utilities and architectural safeguards:
1. **Generic Tenant Query Factory (`useTenantCollection`):** Eliminate human error by encapsulating `.where('companyId', '==', currentUser.companyId)` into a reusable, type-safe hook for any future collection.
2. **Firestore Offline Cache Persistence:** Enable IndexedDB persistent local cache in Firestore SDK to drastically reduce read operations and support offline resilience.
3. **Tenant Data Export Utility:** Provide a compliance-ready data export mechanism (JSON/CSV) for tenant administrators.
4. **Route-Level Code Splitting (Lazy Loading):** Implement `React.lazy` and `<Suspense>` for views to ensure rapid initial page load.

## 2. Architectural Decisions & ADR References
- **ADR 001 (Frontend Stack):** [ADR 001](../ADRs/001-stack-and-architecture.md) — SPA optimization and TanStack Query state cache.
- **ADR 002 (Tenancy Direct Queries):** [ADR 002](../ADRs/002-backend-and-tenancy.md) — All collection queries for tenants must enforce `companyId` filtering. The new generic hook standardizes this rule.
- **ADR 003 (Security & RBAC):** [ADR 003](../ADRs/003-security-and-rbac.md) — Client-side tenant filtering paired with Firestore security rules.
- **ADR 004 (Language Conventions):** [ADR 004](../ADRs/004-language-conventions.md) — All code, types, and documentation in English.
- **ADR 005 (Plans & Execution Log):** [ADR 005](../ADRs/005-changelog-and-planning-record.md) — Feature tracked in this dedicated document.
- **ADR 007 (Git Co-Authorship):** [ADR 007](../ADRs/007-git-coauthorship-convention.md) — Every commit includes `jsdnlb` as co-author.

## 3. Requirements

### 3.1 Functional Requirements
1. **Generic Hook `useTenantCollection<T>`:**
   - Accepts collection name and optional query constraints.
   - Automatically injects `companyId == currentUser.companyId`.
   - Bypasses filter only if `currentUser.role === 'superadmin'`.
   - Returns typed data, loading state, and refetch method.
2. **Offline Resilience:**
   - Configure Firestore with `persistentLocalCache` and multi-tab manager so data is cached locally in IndexedDB.
3. **Data Export Action:**
   - Button in Tenant Settings to download a sanitized JSON backup of tenant data.
4. **Lazy-loaded Routes:**
   - Wrap view components in `React.lazy` with a sleek loading fallback spinner.

### 3.2 Non-Functional Requirements & Constraints
- Pure client-side operation with zero backend dependencies.
- Free-tier quota protection via local cache.
- Zero TypeScript compiler errors with `strict: true`.

---

## 4. Implementation Task Breakdown

### Phase 1: Offline Cache & Firebase Persistence
- [x] **1.1** Configure `persistentLocalCache` with `persistentMultipleTabManager` in `src/lib/firebase.ts`.

### Phase 2: Generic Multi-Tenant Hook (`useTenantCollection`)
- [x] **2.1** Create generic query service `src/services/tenantCollectionService.ts`.
- [x] **2.2** Implement `useTenantCollection<T>` hook in `src/hooks/useTenantCollection.ts`.
- [x] **2.3** Refactor `useCompanyUsers` to optionally leverage the generic collection service.

### Phase 3: Tenant Data Export Utility
- [x] **3.1** Build export utility in `src/services/exportService.ts` generating downloadable JSON files.
- [x] **3.2** Add "Export Tenant Data" action card in `TenantSettingsView.tsx`.

### Phase 4: Route Code Splitting & Suspense
- [x] **4.1** Update `src/App.tsx` with `React.lazy` for all dashboard views.
- [x] **4.2** Add `<Suspense>` wrapper with smooth transition spinner.
- [x] **4.3** Run `npm run build` and verify code splitting chunks.

---

## 5. Security & Verification Checklist
- [x] Generic query hook strictly enforces `companyId` filter for non-superadmins.
- [x] Data export strictly includes only records matching the tenant's `companyId`.
- [x] Production build passes with zero errors and optimized chunk sizes.

---

## 6. Execution Log (What Was Done)
- **2026-10-24:**
  - Configured Firestore IndexedDB offline persistence with `persistentLocalCache` and multi-tab manager in `firebase.ts`.
  - Built generic `tenantCollectionService.ts` and `useTenantCollection<T>` hook that guarantees `.where('companyId', '==', currentUser.companyId)` on all current and future collections.
  - Implemented `exportService.ts` and integrated a downloadable JSON tenant snapshot in `TenantSettingsView.tsx`.
  - Split routes via `React.lazy` and `<Suspense>` in `App.tsx`, reducing individual view chunks to 3-7 kB and application shell to 47 kB.
  - Validated with `oxlint` (0 errors, 0 warnings) and `npm run build` (0 type errors, 347ms build time).

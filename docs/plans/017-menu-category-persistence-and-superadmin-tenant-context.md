# Plan 017: Menu Category Persistence & Superadmin Tenant Context

## 1. Objectives & Context
When attempting to save a new menu category ("Nueva Categoría") in the menu management view (`src/views/bar/MenuView.tsx`), the application failed with the error toast *"Error al guardar la categoría"*.

### Root Cause Analysis
1. **Empty `companyId` in `useMenu.ts` for Superadmins**:
   `useMenuCategories` derived `companyId` via `user?.companyId || ''`. For superadmins (such as Victor Tamayo), `user.companyId` is `null`. Consequently:
   - `useQuery` was disabled (`enabled: Boolean('')` evaluates to `false`), preventing any categories from loading.
   - `createMenuCategory` was invoked with `companyId = ''`, writing an invalid empty company identifier to Firestore.
2. **Missing Payload Sanitization in `menuService.ts`**:
   Unlike `inventoryService.ts` (implemented in Plan 013), `menuService.ts` did not sanitize input objects. Any `undefined` attributes in the form state trigger a Firestore client exception (`Unsupported field value: undefined`).
3. **Missing Composite Index Handling**:
   `fetchMenuCategories` executes `where('companyId', '==', companyId)` combined with `orderBy('sortOrder', 'asc')`. If the composite index is missing in Firestore, the query throws an error. It lacks the fallback pattern implemented in `inventoryService.ts` that queries by tenant and sorts client-side in memory.
4. **Lack of Tenant Context Selection for Superadmins in `MenuView.tsx`**:
   Superadmins manage all tenants. `MenuView.tsx` did not provide a company picker when `user.role === 'superadmin'`, preventing superadmins from selecting which establishment's menu they are viewing and modifying.
5. **Error Swallowing in `handleSaveCategory`**:
   The `catch` block in `handleSaveCategory` discarded the error object without console logging or presenting the specific error message to the user.
6. **Security Rules Superadmin Fallback**:
   In `firestore.rules`, `isSuperAdmin()` checked `getUserData().role == 'superadmin'` without direct evaluation of `request.auth.token.email`. If the `/users/{uid}` document had any fetch delay or latency, writes were rejected with `permission-denied`.

---

## 2. Architectural Decisions & ADR References
- **ADR 002 (Multi-Tenancy Isolation)**: All menu categories and items remain tenant-scoped via `companyId`.
- **ADR 007 & ADR 010 (Superadmin Authority & Payload Sanitization)**:
  - Superadmins can select any tenant or operate on a default active tenant (`companies[0]?.id || 'comp_global'`).
  - All Firestore write payloads must be sanitized through `sanitizePayload` to remove `undefined` properties.
  - Query fallbacks allow client-side sorting when composite indexes are pending in Firestore.

---

## 3. Requirements
1. **`menuService.ts`**:
   - Implement `sanitizePayload` for categories and items.
   - Enhance `fetchMenuCategories` and `fetchMenuItems` with try/catch fallbacks to base queries with in-memory sorting.
   - Ensure `createMenuCategory` and `createMenuItem` assign a valid fallback `companyId` (`companyId || 'comp_global'`).
2. **`useMenu.ts`**:
   - Allow passing an optional `overrideCompanyId` to `useMenuCategories` and `useMenuItems`.
   - Enable queries for superadmins (`Boolean(effectiveCompanyId || userRole === 'superadmin')`).
3. **`MenuView.tsx`**:
   - For `superadmin` users, render an active company switcher at the top of the view so they can switch between tenants seamlessly.
   - Log errors and display descriptive toast error messages on save failure.
4. **`firestore.rules`**:
   - Add direct `request.auth.token.email` validation to `isSuperAdmin()`.
5. **Verification**:
   - Zero TypeScript compilation errors (`tsc -b`, `npm run build`).
   - Clean git commit with mandatory co-author trailer.

---

## 4. Phased Task Checklist
- [x] Phase 1: Draft Plan 017 and register in catalog.
- [x] Phase 2: Update `menuService.ts` with `sanitizePayload`, resilient queries, and safe ID handling.
- [x] Phase 3: Update `useMenu.ts` with optional `companyId` and superadmin query enablement.
- [x] Phase 4: Enhance `MenuView.tsx` with superadmin company switcher and improved error handling.
- [x] Phase 5: Update `firestore.rules` for email-based superadmin recognition.
- [x] Phase 6: Verify build (`tsc -b`, `npm run build`), document execution log, commit, and push.

---

## 5. Execution Log / Record of What Was Done
- Drafted Plan 017 and registered in catalog (`docs/plans/README.md`).
- Implemented `sanitizePayload` in `src/services/menuService.ts` to strip `undefined` fields and prevent Firestore client rejections.
- Added composite index fallbacks with client-side in-memory sorting in `fetchMenuCategories` and `fetchMenuItems`.
- Configured fallback `companyId || 'comp_global'` in `createMenuCategory` and `createMenuItem`.
- Updated `useMenuCategories` and `useMenuItems` in `src/hooks/useMenu.ts` to accept an `overrideCompanyId` parameter and enable queries for superadmins.
- Added an interactive company selector banner for `superadmin` in `src/views/bar/MenuView.tsx`, allowing switching between establishments.
- Updated `handleSaveCategory` and `handleSaveItem` to trim names and descriptions, cast numbers safely, and display informative toast/console errors.
- Updated `firestore.rules` to include direct `request.auth.token.email` validation against `PLATFORM_SUPERADMIN_EMAILS` and allow member/admin/superadmin category & item writes.
- Verified TypeScript compilation and production build (`tsc -b && vite build`) with 0 errors.

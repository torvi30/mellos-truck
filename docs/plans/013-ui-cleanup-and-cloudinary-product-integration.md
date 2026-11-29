# Plan 013: UI Refinements, Cloudinary Media Integration & Inventory Product Unification

**Status:** `In Progress`  
**Created:** 2026-11-23  
**Authors:** Victor Tamayo, Daniel Buitrago

---

## 1. Objectives & Context

Refine the Bar & Café application based on operational feedback:
1. Remove "Visión General" route and navigation across all roles, redirecting straight to operational modules.
2. Fix duplicated navigation items ("Equipo y Empleados") in the sidebar.
3. Clean all internal documentation references ("ADR") from user-facing screens.
4. Simplify "Mi Perfil" by removing redundant security/tenant cards.
5. Integrate Cloudinary client-side image uploading for products and inventory items, configuring English comments in `.env`.
6. Enforce default placeholder image (`https://www.agileworks.com.uy/content/images/thumbs/default-image_450.png`) when no image is uploaded.
7. Resolve inventory saving defect caused by undefined field values and tenant binding.
8. Add quick date range filter presets to Reports: "Hoy", "Últimos 7 días", "Último mes", and "Personalizado".

---

## 2. Architectural Decisions & ADR References

- [ADR 010](../ADRs/010-product-catalog-and-cloudinary-integration.md) — Product Catalog Unification, Cloudinary Media Integration & UI Simplification
- [ADR 008](../ADRs/008-spanish-user-facing-ui.md) — 100% Spanish User-Facing UI
- [ADR 002](../ADRs/002-backend-and-tenancy.md) — Multi-Tenancy Data Isolation

---

## 3. Requirements

### 3.1 Functional Requirements
- **Sidebar & Navigation:** Eliminate "Visión General" link; eliminate duplicate "Equipo y Empleados" link; redirect `/dashboard` to `/dashboard/orders` (or `/dashboard/companies` for superadmin).
- **Admins & Users UI:** Remove all visible mentions of "ADR" from UI cards, banners, and descriptions.
- **User Profile:** Keep personal details (name, email, avatar upload) and remove the "Seguridad y Empresa" card.
- **Cloudinary Integration:** Upload images using Cloudinary unsigned preset `tienda_ropa` on cloud `bchdrvef`.
- **Default Image Policy:** Fallback to `https://www.agileworks.com.uy/content/images/thumbs/default-image_450.png` if no image URL is provided.
- **Inventory Save Fix:** Allow creating/updating inventory items smoothly without rejection, supporting image uploads.
- **Reports Filter Presets:** Four tab/button options: "Hoy", "Últimos 7 días", "Último mes", "Personalizado".

### 3.2 Technical Requirements
- Configure `.env` and `.env.example` with English comments for Cloudinary variables.
- Create `src/services/cloudinaryService.ts`.
- Sanitize Firestore document payloads before `setDoc` / `updateDoc`.
- Retain strict TypeScript types with clean compilation.

---

## 4. Phased Task Checklist

### Phase 1: Documentation & Environment
- [x] Create ADR 010
- [x] Create Plan 013
- [x] Update `docs/plans/README.md`
- [x] Update `.env` and `.env.example` with Cloudinary credentials and English comments

### Phase 2: Cloudinary Service & Product Image Fallback
- [x] Create `src/services/cloudinaryService.ts` with upload method and `DEFAULT_PRODUCT_IMAGE` constant
- [x] Update `src/types/bar.ts` if needed to add optional `imageUrl` to `InventoryItem`

### Phase 3: Inventory Save Fix & Image Integration
- [x] Fix payload sanitization in `inventoryService.ts` to prevent undefined values
- [x] Update `useInventory.ts` to support superadmin company fallback (`companyId || 'comp_global'`)
- [x] Add Cloudinary image uploader & fallback in `InventoryView.tsx`
- [x] Add Cloudinary image uploader in `MenuView.tsx`

### Phase 4: Navigation & Route Redirection
- [x] Remove "Visión General" from `DashboardLayout.tsx`
- [x] Remove duplicate "Equipo y Empleados" in `DashboardLayout.tsx`
- [x] Update `App.tsx` index route to redirect to `/dashboard/orders` or `/dashboard/companies` based on role

### Phase 5: UI Cleanup & User Profile Simplification
- [x] Remove "Seguridad y Empresa" card in `UserProfileView.tsx` and center personal form
- [x] Purge all "ADR" mentions from `TenantSettingsView.tsx` and `AdminDashboardView.tsx`

### Phase 6: Reports Date Filter Presets
- [x] Add "Hoy", "Últimos 7 días", "Último mes", "Personalizado" buttons in `ReportsView.tsx`
- [x] Connect preset clicks to automatic start/end date calculations

### Phase 7: Verification & Git Commit
- [x] Run `npm run build` to verify zero TypeScript errors
- [x] Commit and push changes with ADR 007 co-authorship

---

## 5. Execution Log / What Was Done

### 2026-11-23 — Implementation Record
- Drafted ADR 010 and Plan 013.
- Created `src/services/cloudinaryService.ts` enabling direct unsigned client-side uploads.
- Configured Cloudinary environment variables with English comments in `.env` and `.env.example`.
- Fixed inventory save bug by stripping undefined properties and enabling superadmin company fallback.
- Added product image uploader to inventory items with default image fallback.
- Removed "Visión General" from navigation and removed the duplicate "Equipo y Empleados" sidebar item.
- Purged all ADR labels from UI banners.
- Cleaned UserProfileView by removing the redundant security card.
- Implemented date filter presets in ReportsView.

# Plan 029: Container Inventory Management, Critical Stock Alerts & Cloudinary Uploads

**Status:** Completed  
**Created:** 2026-11-29  
**Execution Lead:** Torvi (Agent) & Daniel Buitrago  

---

## 1. Objectives & Context

Build the physical container warehouse and parts store inventory system for truck accessories, lighting, stainless steel components, and exhaust systems with threshold alerts and direct image uploads.

## 2. Architectural Decisions
- [ADR 002: Multi-Tenancy Isolation (`companyId`)](../ADRs/002-backend-and-tenancy.md)
- [ADR 010: Product Catalog & Cloudinary Media Integration](../ADRs/010-product-catalog-and-cloudinary-integration.md)
- [ADR 015: Container Inventory & Critical Stock Alerts](../ADRs/015-container-inventory-and-parts-deduction.md)

## 3. Phased Task Checklist

- [x] Define `WorkshopPart` interface in `src/types/workshop.ts`
- [x] Implement multi-tenant Firestore operations in `src/services/workshopService.ts` (`fetchWorkshopParts`, `createWorkshopPart`, `updateWorkshopPart`, `deleteWorkshopPart`)
- [x] Implement automatic inventory stock deduction when orders consume container parts
- [x] Build `WorkshopPartModal.tsx` with direct Cloudinary unsigned upload integration
- [x] Build `WorkshopInventoryView.tsx` with category filtering and critical stock badges
- [x] Implement CSV tabular inventory export for audit reconciliation
- [x] Verify compilation with `npx tsc -b` and `npm run build`

## 4. Execution Log
- **2026-11-29:** Completed `WorkshopInventoryView` and `WorkshopPartModal`. Tested Cloudinary image uploads and critical stock threshold highlights (`stock <= min_stock_alert`).

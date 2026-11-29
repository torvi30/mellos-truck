# Plan 028: Heavy Truck Patio Kanban Board, Work Orders & Proforma Invoicing

**Status:** Completed  
**Created:** 2026-11-29  
**Execution Lead:** Torvi (Agent) & Daniel Buitrago  

---

## 1. Objectives & Context

Implement the core operational workshop patio management interface for heavy duty vehicle transformation projects, including stage progression, parts consumption, and printable proforma invoices.

## 2. Architectural Decisions
- [ADR 001: Stack SPA React + Vite + TypeScript](../ADRs/001-stack-and-architecture.md)
- [ADR 002: Multi-Tenancy Isolation (`companyId`)](../ADRs/002-backend-and-tenancy.md)
- [ADR 013: Heavy Truck Workshop Multi-Tenant Vertical](../ADRs/013-truck-workshop-multitenant-vertical.md)
- [ADR 014: Workshop Patio Kanban Board & Invoicing Proforma](../ADRs/014-workshop-patio-kanban-and-invoicing.md)

## 3. Phased Task Checklist

- [x] Define `WorkOrder`, `WorkOrderItem`, and `WorkOrderStage` domain models in `src/types/workshop.ts`
- [x] Implement multi-tenant Firestore CRUD methods in `src/services/workshopService.ts` (`fetchWorkOrders`, `createWorkOrder`, `updateWorkOrderStage`, `deleteWorkOrder`)
- [x] Create TanStack Query hooks with optimistic cache invalidation in `src/hooks/useWorkshop.ts`
- [x] Build `WorkOrderModal.tsx` for creating/editing orders with container parts picker
- [x] Build `InvoiceModal.tsx` for executive proforma billing with dynamic QR verification
- [x] Build `WorkshopKanbanView.tsx` with 5-column stage flow (`Ingreso`, `Taller`, `Pintura`, `Terminado`, `Entregado`)
- [x] Implement 1-click demo data seeder (`seedWorkshopDemoData`)
- [x] Add CSV export functionality for workshop orders
- [x] Verify compilation with `npx tsc -b` and `npm run build`

## 4. Execution Log
- **2026-11-29:** Successfully created `WorkshopKanbanView`, `WorkOrderModal`, and `InvoiceModal`. Tested multi-tenant querying by `companyId` and verified proforma printing styling.

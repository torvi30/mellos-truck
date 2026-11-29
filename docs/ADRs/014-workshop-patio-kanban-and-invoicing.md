# ADR 014: Workshop Patio Kanban Board, Work Order Lifecycle & Invoicing Proforma

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago  

---

## Context

In heavy duty vehicle modification workshops, tracking the physical and structural transformation of a vehicle (tractomula) through progressive physical patio stations is crucial for operational synchronization, customer transparency, and billing accuracy.

In the prototype (`mello-truck`), work orders were updated across 5 stages, but lacked strict multi-tenant isolation, real-time reactive TanStack Query state synchronization, and verifiable audit fields required by the multi-tenant SaaS core seed.

## Architectural Decision

1. **Patio Kanban Lifecycle Stages:**
   Every work order follows 5 sequential stages represented in `WorkOrderStage`:
   - `Ingreso` (20% progress): Diagnostic, dismantling, initial structural check.
   - `Taller` (45% progress): Pailería, computerized laser cutting, TIG welding, stainless steel fitting.
   - `Pintura` (70% progress): Polyurethane application, high-gloss baking, mirror polish.
   - `Terminado` (90% progress): Quality inspection, LED electrical checks, showroom staging.
   - `Entregado` (100% progress): Dispatched to highway with official warranty certificate.

2. **Multi-Tenant Collection Schema (`/work_orders`):**
   - Each order document contains: `companyId`, `cliente`, `telefono`, `placa`, `marca`, `linea`, `color`, `descripcion`, `estado`, `items` (allocated container parts), `costo_mano_obra`, `costo_repuestos`, `costo_total`, `slug`, `magic_token`, `before_url`, `after_url`, `fecha_ingreso`, `fecha_estimada`, `createdAt`, `updatedAt`.
   - Every query strictly enforces `.where('companyId', '==', currentUser.companyId)`.

3. **Automatic Inventory Stock Deduction:**
   - When parts from the container catalog (`items`) are attached or modified within a work order, the service layer atomically updates the corresponding `/workshop_parts` stock count to prevent double allocation.

4. **Proforma Invoice Generator (`InvoiceModal`):**
   - Renders an executive printable invoice sheet containing tenant branding, invoice sequential number, itemized labor and parts breakdown, QR code verification pointing to the vehicle tracking URL, and standard payment notes.

---

## Consequences

- Mechanics and patio managers can drag/drop or advance orders through stages with immediate visual feedback.
- Proforma billing is instant, printable, and mathematically bound to items consumed in patio.
- Multi-tenancy integrity is preserved at the database and application levels.

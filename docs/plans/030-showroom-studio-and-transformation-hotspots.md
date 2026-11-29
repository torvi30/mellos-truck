# Plan 030: Showroom Studio 4K, Before/After Slider & Inspection Hotspots

**Status:** Completed  
**Created:** 2026-11-29  
**Execution Lead:** Torvi (Agent) & Daniel Buitrago  

---

## 1. Objectives & Context

Create the Showroom Studio administration interface and public showcase capabilities for visual vehicle transformations, featuring interactive GPU clip-path comparison sliders and 360° inspection detail hotspots.

## 2. Architectural Decisions
- [ADR 002: Multi-Tenancy Isolation (`companyId`)](../ADRs/002-backend-and-tenancy.md)
- [ADR 013: Heavy Truck Workshop Multi-Tenant Vertical](../ADRs/013-truck-workshop-multitenant-vertical.md)
- [ADR 016: Showroom Studio 4K & Inspection Hotspots](../ADRs/016-showroom-studio-and-transformation-hotspots.md)

## 3. Phased Task Checklist

- [x] Define `ShowroomProject` and `ShowroomHotspot` interfaces in `src/types/workshop.ts`
- [x] Implement multi-tenant Firestore operations in `src/services/workshopService.ts` (`fetchShowroomProjects`, `createShowroomProject`, `updateShowroomProject`)
- [x] Create `BeforeAfterSlider.tsx` using GPU accelerated `clip-path` polygon calculation with touch support
- [x] Create `TransformationShowcase.tsx` with interactive hotspot pin selector and modal drawer
- [x] Build `WorkshopShowroomView.tsx` administrative studio with live preview and custom slug generator
- [x] Build `WorkshopMagicLinksView.tsx` for WhatsApp client sharing
- [x] Verify compilation with `npx tsc -b` and `npm run build`

## 4. Execution Log
- **2026-11-29:** Implemented `BeforeAfterSlider` and `TransformationShowcase`. Created `WorkshopShowroomView` and `WorkshopMagicLinksView` with WhatsApp pre-filled templates.

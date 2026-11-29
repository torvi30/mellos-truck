# Plan 032: Executive Workshop Control Center, Financial Metrics & Fleet Brand Analytics

**Status:** Completed  
**Created:** 2026-11-29  
**Execution Lead:** Torvi (Agent) & Daniel Buitrago  

---

## 1. Objectives & Context

Implement an executive dashboard view for workshop tenant owners and managers to review real-time financial turnover (facturación, mano de obra, repuestos), order stage bottlenecks, and fleet brand breakdown.

## 2. Architectural Decisions
- [ADR 002: Multi-Tenancy Isolation (`companyId`)](../ADRs/002-backend-and-tenancy.md)
- [ADR 013: Heavy Truck Workshop Multi-Tenant Vertical](../ADRs/013-truck-workshop-multitenant-vertical.md)
- [ADR 018: Executive Workshop Control Center & Financial KPIs](../ADRs/018-workshop-executive-dashboard-and-financial-kpis.md)

## 3. Phased Task Checklist

- [x] Create `WorkshopDashboardView.tsx` with 4 core KPIs: Órdenes en Patio, Showroom 4K, Cotizaciones Web, and Alerta Stock Container
- [x] Implement real-time financial aggregation: Total Revenue, Labor Revenue, Parts Revenue, and Average Ticket
- [x] Implement visual heavy truck brand analytics bars (Kenworth, Mack, Peterbilt, Freightliner, International)
- [x] Implement operational patio efficiency indicators (Days in workshop, completion rate, stage funnel distribution)
- [x] Render quick-access recent active patio orders table
- [x] Register `/dashboard/workshop` in `DashboardLayout.tsx` and configure as default redirect in `App.tsx`
- [x] Verify clean build with `npx tsc -b` and `npm run build`

## 4. Execution Log
- **2026-11-29:** Developed and integrated `WorkshopDashboardView`. Validated financial metric calculations and dynamic redirect for workshop tenants.

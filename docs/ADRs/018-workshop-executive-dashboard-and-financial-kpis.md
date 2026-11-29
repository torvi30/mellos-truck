# ADR 018: Executive Workshop Control Center, Financial Metrics & Fleet Brand Analytics

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago  

---

## Context

Workshop business owners and administrators require an executive cockpit summarizing operational velocity, financial volume, inventory health, and vehicle fleet distribution without manually reviewing individual orders or invoices.

## Architectural Decision

1. **Executive Dashboard (`WorkshopDashboardView`):**
   - Placed at `/dashboard/workshop` as the primary index redirect for workshop tenants.
   - Replaces the generic bar operations dashboard with industrial workshop analytics.

2. **Core Financial KPIs:**
   - Total Patio Revenue: Sum of all `costo_total` across active and completed orders.
   - Labor Revenue: Itemized labor billings (`costo_mano_obra`).
   - Parts Revenue: Value of container inventory consumed in builds (`costo_repuestos`).
   - Average Ticket: Mean billing amount per vehicle transformation.

3. **Fleet Brand Distribution Analytics:**
   - Real-time aggregation of heavy duty tractomula brands: Kenworth, Mack, Peterbilt, Freightliner, International.
   - Rendered as proportional visual progress bars with brand-themed color coding.

4. **Patio Operational Efficiency:**
   - Mean duration in workshop (days).
   - Order completion rate (Delivered vs Total orders).
   - Distribution of trucks currently queued at each of the 5 patio stages.

---

## Consequences

- Workshop owners gain real-time visibility into business profitability and patio bottlenecks.
- Multi-tenant tenant scoping guarantees complete financial confidentiality between different workshop companies.

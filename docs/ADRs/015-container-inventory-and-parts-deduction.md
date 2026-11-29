# ADR 015: Container Inventory Management, Critical Stock Alerting & Direct Cloudinary Media

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago  

---

## Context

Heavy truck workshops often operate a physical "Container Store" or warehouse on-site for immediate sale and installation of custom parts, accessories, 304-grade stainless steel components, and LED lighting.

Inventory requires real-time stock tracking, threshold alerting (to re-order before running out during a build), container shelf location tagging, and direct photo uploads without intermediate Node.js server dependencies.

## Architectural Decision

1. **Collection Schema (`/workshop_parts`):**
   - Fields: `id`, `companyId`, `nombre`, `sku`, `precio`, `stock`, `min_stock_alert`, `categoria`, `imagen_url`, `descripcion`, `material`, `compatibilidad`, `tiempo_instalacion`, `garantia`, `incluye`, `ubicacion_contenedor`, `createdAt`, `updatedAt`.
   - Categories: `Acero Inoxidable`, `Iluminación`, `Escapes y Cornetas`, `Lujos`, `Estructura`.

2. **Threshold Stock Alerting:**
   - Any part with `stock <= min_stock_alert` is visually highlighted with a glowing rose badge in `WorkshopInventoryView` and tracked as a primary KPI in `WorkshopDashboardView`.

3. **Direct Cloudinary Upload (ADR 010):**
   - Media uploads bypass any backend server. Parts photos are directly uploaded to Cloudinary using an unsigned upload preset and saved as secure WebP/AVIF URLs.

4. **CSV Export Utility:**
   - Built-in tabular export for periodic physical inventory audits and accountant reconciliation.

---

## Consequences

- Workshop operators can quickly locate parts by physical container/shelf coordinates.
- Parts critical shortage is prevented via automated visual alerts.
- Image storage and delivery is fast, CDN-cached, and requires zero Node.js server maintenance.

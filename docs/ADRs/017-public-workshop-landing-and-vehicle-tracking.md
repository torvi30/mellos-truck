# ADR 017: Public Workshop Cinematic Landing, Live Truck Plate Tracker & WhatsApp Lead Pipeline

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago  

---

## Context

Each tenant operating a heavy truck modification workshop requires a high-converting, public-facing digital presence that combines commercial lead acquisition, physical location discovery, parts storefront, and live customer self-service vehicle tracking.

## Architectural Decision

1. **Public URL Structure (ADR 012):**
   - Public Landing: `/:companyTag/taller` (or `/:slug/taller`).
   - Magic Vehicle Showcase: `/:companyTag/galeria/:slug`.
   - Requires zero authentication (`public` read permissions in `firestore.rules`).

2. **Live Truck Tracker Modal (`TruckTrackerModal`):**
   - Allows vehicle owners to type their license plate (e.g., `WTL-892`).
   - Queries `/work_orders` by `placa` within the company's tenant boundary.
   - Renders a 5-stage graphical progress stepper showing current station, estimated delivery date, stage notes, and direct WhatsApp contact to the assigned mechanic.

3. **Inbound Quote Pipeline & Lead Conversion:**
   - 2-minute in-page quote form and floating rapid quote modal.
   - Saves to root collection `/workshop_quotes` with `companyId`.
   - Admins can convert a quote into an active patio work order in 1 click from `WorkshopQuotesView`.

4. **Landing CMS Configuration (`WorkshopLandingEditorView`):**
   - Editable tenant settings saved in `/workshop_landing_configs`: announcement banners, hero headlines, slogans, counter badges, testimonials, and Google Maps/Waze geolocation coordinates.

---

## Consequences

- Drivers on the road can track their truck's status without calling the front desk.
- Lead acquisition is immediate and integrated with WhatsApp communication.

# ADR 016: Showroom Studio 4K, Interactive Before/After Comparison & Inspection Hotspots

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago  

---

## Context

The primary commercial driver for custom vehicle workshops is demonstrating the dramatic transformation of a truck from raw or worn chassis into a show-winning customized vehicle.

The client prototype contained interactive Before/After sliders and detail hotspots. We need to formalize this capability into a multi-tenant Showroom Studio with GPU hardware-accelerated clipping and hotspot coordinate pinning.

## Architectural Decision

1. **Hardware-Accelerated Before/After Component (`BeforeAfterSlider`):**
   - Implemented with CSS GPU clip-path (`clipPath: polygon(...)`).
   - Supports touch gestures, mouse dragging, and vertical/horizontal responsive aspect ratios.

2. **360° / Detail Inspection Hotspots (`TransformationShowcase`):**
   - Curated hotspots allow pinning interactive inspection points over key craft areas (e.g. 20" chrome bumper, American sunvisor, Hadley air horns, Alcoa spike wheels).
   - Each hotspot renders an informative drawer or modal highlighting craftsmanship, materials, and warranty.

3. **Multi-Tenant Collection Schema (`/workshop_showroom`):**
   - Fields: `id`, `companyId`, `title`, `slug`, `vehicle_type`, `client_name`, `plate`, `description`, `before_image`, `after_image`, `video_url`, `specs`, `hotspots`, `is_featured`, `createdAt`.
   - Magic link URLs generated as `/:companyTag/galeria/:slug`.

---

## Consequences

- Prospective truck owners can interactively explore the workshop's portfolio in cinematic 4K detail.
- Hotspots demonstrate material superiority (304 stainless steel, TIG welding) to justify premium pricing.

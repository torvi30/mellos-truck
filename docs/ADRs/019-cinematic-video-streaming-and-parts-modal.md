# ADR 019: 4K Cinematic Video Streaming Player & Container Accessory Technical Inspection Modal

**Status:** Accepted  
**Date:** 2026-11-29  
**Authors:** Victor Tamayo, Daniel Buitrago  

---

## Context

High-end customization workshops leverage drone flyover footage, highway test drives, and high-definition photography to market their craft. Furthermore, customers browsing the container catalog on the public landing need to inspect detailed technical specifications, compatibility, and warranties before inquiring on WhatsApp.

## Architectural Decision

1. **Cinematic Video Player (`CinematicVideoPlayer`):**
   - Supports direct video playback (HTTP streaming / MP4 / WebM) with custom controls, fullscreen toggle, and sound controls.
   - Automatically detects and resolves YouTube and Vimeo URLs into privacy-enhanced zero-tracking embeds (`youtube-nocookie.com`).
   - Integrated into `PublicWorkshopShowroomView` whenever a project includes a `video_url`.

2. **Container Product Detail Modal (`ProductDetailModal`):**
   - Opened directly from the public landing when a customer clicks on a container accessory card.
   - Renders large product visual with zoom preview, material badges (304 Stainless Steel), stock availability badge, and container location.
   - Includes interactive quantity selector (+ / -) calculating dynamic subtotals.
   - Features a 1-tap WhatsApp consultation button pre-filled with the exact product name, quantity, SKU, and unit price in COP.
   - Surfaces related accessory recommendations from the same tenant's container catalog.

---

## Consequences

- Enhances visual marketing with fluid video playback across desktop and mobile devices.
- Reduces friction in commercial inquiries by providing customers with instant technical specs and pre-formatted WhatsApp orders.

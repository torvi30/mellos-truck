# Plan 031: Public Workshop Cinematic Landing, Live Plate Tracker & WhatsApp Lead Pipeline

**Status:** Completed  
**Created:** 2026-11-29  
**Execution Lead:** Torvi (Agent) & Daniel Buitrago  

---

## 1. Objectives & Context

Build the public-facing cinematic landing page (`/:companyTag/taller`) for heavy truck modification workshops, incorporating live license-plate tracking, rapid quotation requests, and customizable CMS settings.

## 2. Architectural Decisions
- [ADR 002: Multi-Tenancy Isolation (`companyId`)](../ADRs/002-backend-and-tenancy.md)
- [ADR 012: Custom Company Public Links & Slug Management](../ADRs/012-custom-company-public-links-and-slug-management.md)
- [ADR 017: Public Workshop Cinematic Landing & Live Plate Tracker](../ADRs/017-public-workshop-landing-and-vehicle-tracking.md)

## 3. Phased Task Checklist

- [x] Create `TruckTrackerModal.tsx` querying `/work_orders` by plate within the tenant boundary
- [x] Create `QuickQuoteModal.tsx` for rapid lead acquisition
- [x] Build `WorkshopLandingEditorView.tsx` CMS for editing slogans, announcement banners, metrics, testimonials, and geolocation
- [x] Build `PublicWorkshopLandingView.tsx` (`/:companyTag/taller`) with dark industrial styling, hero counter pills, Before/After studio, container catalog preview, and in-page quote form
- [x] Build `PublicWorkshopShowroomView.tsx` (`/:companyTag/galeria/:slug`) for customer 4K magic links
- [x] Register public routes in `src/App.tsx`
- [x] Deploy and verify Firestore public read security rules

## 4. Execution Log
- **2026-11-29:** Deployed public landing and showroom views. Verified slug lookup and truck tracker modal with real-time Firestore queries.

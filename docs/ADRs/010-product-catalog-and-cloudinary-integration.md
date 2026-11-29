# ADR 010: Product Catalog Unification, Cloudinary Media Integration & UI Simplification

**Status:** Accepted  
**Date:** 2026-11-23  
**Authors:** Victor Tamayo, Daniel Buitrago

---

## Context

Following the initial vertical migration for Bares & Cafés (ADR 009), several operational and architectural refinements are required:

1. **Product & Inventory Unification:**
   In bars and restaurants, stock articles/items in inventory correspond to sellable or consumable products. Items must support rich product attributes, notably direct media asset storage (product images).

2. **Media Asset Storage Strategy (Cloudinary):**
   Product images need high availability, fast edge CDN distribution, and client-side optimization. Rather than storing large base64 strings or relying exclusively on Firebase Storage buckets, we adopt Cloudinary via unsigned client-side uploads with the preset `tienda_ropa` on cloud `bchdrvef`.

3. **Fallback Asset Policy:**
   If a product is registered without a custom uploaded image, the application MUST automatically apply the standardized fallback placeholder:
   `https://www.agileworks.com.uy/content/images/thumbs/default-image_450.png`

4. **UI Streamlining & Removal of Architectural Jargon:**
   - The generic "Visión General" (Overview) view was a boilerplate artifact that adds unnecessary navigation steps in a fast-paced bar environment. Direct access to operational views (Orders for staff/admins, Companies for superadmins) is required.
   - Internal architectural abbreviations ("ADR 002", "ADR 003") were leaking into production UI banners. These must be purged from user-facing screens and kept strictly in repository markdown documentation.
   - The User Profile view contained redundant tenant security cards that cluttered personal settings.

## Decision

1. **Cloudinary Client Service (`src/services/cloudinaryService.ts`):**
   - Provide direct unsigned upload to `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`.
   - Use environment variables with English comments:
     `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_API_KEY`, `VITE_CLOUDINARY_UPLOAD_PRESET`, and `CLOUDINARY_URL`.
   - Provide a centralized constant `DEFAULT_PRODUCT_IMAGE = 'https://www.agileworks.com.uy/content/images/thumbs/default-image_450.png'`.

2. **Inventory Document Sanitization & Superadmin Fallback:**
   - Sanitize all inventory payload fields to strip `undefined` values before sending to Firestore `setDoc`, preventing `Unsupported field value: undefined` crashes.
   - Provide fallback `companyId` for superadmins (`user.companyId || 'comp_global'`) so superadmins can view and create inventory records without restriction.

3. **Navigation & Routing Overhaul:**
   - Remove "Visión General" from `navLinks` in `DashboardLayout.tsx` for all roles.
   - Set index `/dashboard` route to redirect dynamically to `/dashboard/orders` (or `/dashboard/companies` for superadmin).
   - Eliminate duplicated "Equipo y Empleados" links in the sidebar.

4. **UI Cleaning:**
   - Remove internal ADR references from all user-facing views.
   - Simplify `UserProfileView.tsx` to focus purely on user credentials and personal avatar/name updates.

5. **Enhanced Sales Reporting:**
   - Add preset date filter controls: "Hoy" (Today), "Últimos 7 días" (Last 7 days), "Último mes" (Last 30 days), and "Personalizado" (Custom range picker).

## Consequences

- **Positive:** Cleaner, faster user experience tailored strictly to bar/café operations. Reliable image uploads with CDN delivery and standard placeholder fallback.
- **Positive:** Eliminates Firestore `undefined` field exceptions on inventory saves.
- **Negative:** Cloudinary client-side upload relies on an unsigned preset; file size and format restrictions should be handled client-side before dispatch.

## References

- [ADR 002](./002-backend-and-tenancy.md) — Backend & Tenancy
- [ADR 008](./008-spanish-user-facing-ui.md) — Spanish User-Facing UI
- [ADR 009](./009-bar-cafe-vertical-domain.md) — Bar & Café Vertical Domain Integration

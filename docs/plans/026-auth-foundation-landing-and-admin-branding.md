# Plan 026: Auth-Foundation Landing Showcase & Admin Branding Suite

## 1. Objectives & Context
In `auth-foundation`, the restaurant/business vertical featured an end-to-end customizable public landing page and a rich administration suite:
- Dynamic theme colors (`landingBgColor`, `landingProductCardBgColor`, `landingProductSelectedColor`, `landingFooterBgColor`) with quick presets and real-time live preview.
- High-end Apple-showcase promotional hero banner with active coupons, 1-click code copying, and expiration badges.
- Weekly 7-day business hours schedule with real-time "Abierto Ahora" / "Cerrado" pulse indicator and midnight-crossing support for nightlife establishments.
- Interactive Google Maps embed with auto-fallback from address/coordinates and direct Waze/Maps directions.
- Comprehensive footer with store branding, contact channels (WhatsApp, phone, address), social links (Instagram, Facebook, etc.), and copyright.

The user requested:
> *"te acueras que te pase auth-fundation revisa la landing de auth-fundation y quiero que copiemmos esa lading pra qeu la de bares y cafes tenga es lading yh esa configuracon desde el admin porfavor que opienas de la idea que se me ocurrio =?"*
> *"arranque,os habrer como nos va"*

Our goal is to integrate these proven capabilities from `auth-foundation` into `bares-company` without compromising any of our existing strengths (TanStack Query, React 19, Tailwind CSS, multi-tenant Firestore isolation, table QR ordering, customizable payment methods, and mobile-optimized drawers).

## 2. Architectural Decisions & ADR References
- **ADR 002 & ADR 007 (Tenant Data Integrity & Schema Extension)**:
  - Extend the `Company` interface in `src/types/company.ts` with optional branding, promotion, schedule, and location attributes (`brandingColors`, `promotion`, `businessHours`, `locationUrl`, `googleMapsEmbedUrl`, `phone`, `whatsappNumber`, `address`, `socialLinks`, `footerDescription`).
  - Stored directly inside the `/companies/{companyId}` Firestore document, fully backward compatible.
- **Color Utilities & Contrast Engine (`src/lib/colorUtils.ts`)**:
  - Port `normalizeHexColor`, `isDarkColor` (YIQ relative luminance), and `COLOR_PRESETS` from `auth-foundation`.
  - Enables automatic dark/light text contrast computation so text is always legible regardless of background color.
- **Location & Google Maps Engine (`src/lib/mapUtils.ts`)**:
  - Port `cleanLocationInput` and `getMapEmbedUrl` to convert coordinates, iframe tags, place links, or raw addresses into valid iframe embed URLs.
- **Tabbed Admin Branding Center (`src/views/tenant/TenantSettingsView.tsx`)**:
  - Organize settings into 6 intuitive tabs: General & Contact, Branding Colors & Preview, Promotional Showcase, Weekly Schedule, Location & Google Maps, and Payment Methods.
- **Enhanced Public Storefront (`src/views/public/PublicMenuView.tsx`)**:
  - Render customized colors, promotional hero banner, Google Maps section, and enriched 3-column footer with real-time open/closed status.

## 3. Requirements
1. **Types & Schema**:
   - Define `CompanyPromotion`, `BusinessHours`, `DaySchedule`, `CompanySocialLinks`, and `CompanyBrandingColors` in `src/types/company.ts`.
2. **Utilities**:
   - Implement `src/lib/colorUtils.ts` with color normalization, YIQ contrast, and 10 thematic presets (Burger, Coffee, Bar/Nightlife, Botanical, Mediterranean, Nordic, etc.).
   - Implement `src/lib/mapUtils.ts` with embed URL resolution and address cleaning.
3. **Tenant Admin Settings**:
   - Modern tabbed navigation in `TenantSettingsView.tsx`:
     - **General**: Name, logo, vertical, contact phone, WhatsApp for orders, address, social links.
     - **Colores & Apariencia**: 4 color pickers, 10 quick presets, interactive live preview simulating headers and cards.
     - **Promociones**: Promotional banner toggle, badge text, promo title, description, coupon code, expiration date.
     - **Horarios**: 7 days (Monday - Sunday) with open/close time pickers and active switches.
     - **Ubicación & Mapa**: Address, direct map URL, Google Maps iframe embed, interactive map test preview.
     - **Métodos de Pago**: Existing configurable payment options from Plan 020.
4. **Public Storefront (`PublicMenuView.tsx`)**:
   - Apply dynamic background, card, selected accent, and footer colors with automatic contrast.
   - Insert Apple-showcase promotional hero banner above categories with 1-click coupon code copying.
   - Insert Google Maps interactive section.
   - Insert rich 3-column footer with live weekly hours, "Abierto Ahora" / "Cerrado" status, social links, and contact channels.
   - Preserve table QR resolution, cart drawer, live search, and cash/transfer checkout flows.
5. **Quality & Verification**:
   - Pass TypeScript build (`npx tsc -b && npm run build`) and linter (`npm run lint`).
   - Commit with mandatory co-author trailer.

## 4. Phased Task Checklist
- [x] Phase 1: Update `src/types/company.ts` with promotion, business hours, social links, and branding color interfaces.
- [x] Phase 2: Create `src/lib/colorUtils.ts` and `src/lib/mapUtils.ts` with presets and contrast calculators.
- [x] Phase 3: Upgrade `src/views/tenant/TenantSettingsView.tsx` with a 6-tab branding control center and live preview.
- [x] Phase 4: Upgrade `src/views/public/PublicMenuView.tsx` with dynamic theming, promotional showcase, map, and footer.
- [x] Phase 5: Verify build (`npx tsc -b && npm run build`) and lint (`npm run lint`).
- [x] Phase 6: Document execution log and commit changes with mandatory co-author trailer.

## 5. Execution Log / Record of What Was Done
1. **Schema & Types Extension (`src/types/company.ts`)**:
   - Added `CompanyPromotion`, `DaySchedule`, `BusinessHours`, `DEFAULT_BUSINESS_HOURS`, `CompanySocialLinks`, and `CompanyBrandingColors`.
   - Extended `Company` interface with `phone`, `whatsappNumber`, `address`, `municipality`, `department`, `locationUrl`, `googleMapsEmbedUrl`, `footerDescription`, `socialLinks`, `promotion`, `businessHours`, and `brandingColors`.

2. **Color & Map Utilities (`src/lib/colorUtils.ts` & `src/lib/mapUtils.ts`)**:
   - Created `normalizeHexColor`, `isDarkColor` (YIQ luminance), and 8 custom presets (`COLOR_PRESETS`) tailored for bars, pubs, cafes, and gastrobares.
   - Created `cleanLocationInput` and `getMapEmbedUrl` to handle coordinates, iframe embeds, place names, and automated address fallbacks.

3. **6-Tab Admin Branding Center (`src/views/tenant/TenantSettingsView.tsx`)**:
   - Replaced flat settings layout with 6 clean tabs:
     - `Empresa & Contacto`: Name, logo upload, vertical, phone, WhatsApp for orders, address, and social links (Instagram, Facebook, TikTok).
     - `Colores & Apariencia`: 4 color pickers, 8 one-click presets, and real-time interactive preview simulating header, products, and footer.
     - `Promociones & Cupones`: Apple showcase hero banner toggle, badge text, promo title, description, coupon code, validUntil, and live preview.
     - `Horarios de Atención`: 7-day schedule with open/close time inputs, day-by-day active toggles, and live open status indicator.
     - `Ubicación & Mapa`: Physical address, direct Google Maps/Waze link, embed URL input, and interactive map preview.
     - `Métodos de Pago`: Configurable payment options (Efectivo en mesa, Transferencia, Datáfono).
   - Added sticky save bar with visual feedback.

4. **Public Storefront Dynamic Theming & Showcase (`src/views/public/PublicMenuView.tsx`)**:
   - Dynamic landing background, product card background, accent/selected button colors, and footer background with automated light/dark contrast.
   - Apple-showcase promotional hero banner with glowing ambient specular rings, badge pill, promo details, and 1-click coupon code copy.
   - Real-time "Abierto Ahora" / "Cerrado" status pill in the navbar and footer with nightlife midnight-crossing support.
   - Interactive Google Maps section with embed iframe and directions link.
   - Enriched 3-column footer displaying store identity, direct contact channels (WhatsApp, phone, address), weekly 7-day schedule, social links, and copyright.
   - Seamlessly retained table QR resolution, cart drawer with safe-area spacing, and real-time kitchen/POS ordering.

5. **Verification**:
   - `npx tsc -b && npm run build` passed with zero errors.
   - `npm run lint` (`oxlint`) passed with zero errors across 66 files.

# Plan 019: Public Landing Storefront Permissions & Slug Resolution

## 1. Objectives & Context
The user reported that visiting `http://localhost:5173/wepa/landing` displays "Carta no disponible - Empresa o establecimiento no encontrado."
Root cause analysis shows two complementary blockers:
1. **Firestore Security Rules**: The `/companies` collection had restricted read access (`allow read: if isMemberOf(companyId);`), preventing unauthenticated customers (and public visitors scanning a table QR code) from querying or fetching the company profile. Public menus require public read access to basic company information (`allow read: if true;`), just like `/menu_categories` and `/menu_items`. Additionally, `/orders` needed rule adjustments to allow public order creation with `origin: 'qr_mesa'`.
2. **Slug Prioritization in `fetchCompanyBySlugOrId`**: The function previously attempted `fetchCompanyById` first. If a legacy document had the same ID as a slug without required fields, or when resolving customized storefront slugs like `wepa`, slug/tag queries should take precedence or fall back cleanly to `fetchCompanyById`.

## 2. Architectural Decisions & ADR References
- **ADR 002 (Multi-Tenant Isolation)**: All public landing queries resolve against the specific tenant's data.
- **ADR 011 (Table QR Codes & Public Ordering Landing)**: Unauthenticated customers access landing pages and place table orders.
- **ADR 012 (Custom Company Public Links & Slug Management)**: Companies define custom human-friendly URLs such as `/:slug/landing` and `/landing/:slug`.

## 3. Requirements
- Allow public read on `/companies/{companyId}` in `firestore.rules`.
- Allow public order creation in `/orders` when `origin == 'qr_mesa'`.
- Deploy updated Firestore rules using `firebase deploy --only firestore:rules`.
- Refactor `fetchCompanyBySlugOrId` in `src/services/companyService.ts` to prioritize slug/companyTag lookup over raw ID lookup, with resilient field fallbacks (`tradeName`, `businessName`).
- Verify in browser that `http://localhost:5173/wepa/landing` loads successfully with "el cafe de las flores" branding and all liquor items.

## 4. Phased Task Checklist
- [x] Phase 1: Update `firestore.rules` for `/companies` (public read) and `/orders` (public QR order creation).
- [x] Phase 2: Deploy updated rules to Firebase Cloud using `firebase deploy --only firestore:rules`.
- [x] Phase 3: Enhance `fetchCompanyBySlugOrId` in `src/services/companyService.ts` to prioritize slug and tag matching.
- [x] Phase 4: Validate TypeScript compilation, build, and verify `localhost:5173/wepa/landing`.
- [x] Phase 5: Commit changes with mandatory co-author trailer and update plan log.

## 5. Execution Log / Record of What Was Done
1. **Identified Root Causes**:
   - `/companies` rule only allowed authenticated members (`isMemberOf`), preventing unauthenticated customers and QR landing visitors from loading company info.
   - `fetchCompanyBySlugOrId` queried by ID before slug, which collided when slugs matched legacy document IDs or when unauthenticated queries threw permission errors before falling back.
2. **Updated `firestore.rules`**:
   - Set `allow read: if true;` on `/companies/{companyId}` for public storefronts and digital QR menus.
   - Set `allow create: if ... || (request.resource.data.origin == 'qr_mesa' && request.resource.data.companyId != null)` on `/orders` for anonymous table orders.
3. **Deployed Rules to Firebase Cloud**:
   - Successfully executed `firebase deploy --only firestore:rules` to `bares-company`.
4. **Enhanced `companyService.ts`**:
   - Re-ordered `fetchCompanyBySlugOrId` to query by `slug` and `companyTag` first, then fall back to document ID.
   - Added robust field fallbacks for company name (`name || tradeName || businessName || 'Establecimiento'`).
5. **Verification**:
   - Unauthenticated REST curl calls to Firestore `/companies/comp_1795468999136` and `runQuery` by slug returned 200 OK.
   - `npx tsc -b && npm run build` succeeded with 0 errors.

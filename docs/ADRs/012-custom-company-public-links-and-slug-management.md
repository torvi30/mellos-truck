# ADR 012: Custom Company Public Links & Slug Management

## Status
Accepted

## Date
2026-11-23

## Context & Problem Statement
Establishments in the hospitality and nightlife vertical (bars, cafés, gastro-pubs, and restaurants) require branded, memorable public URLs rather than opaque technical IDs (e.g. `comp_1732389104`). 

Venues need to customize their public store link (e.g. `https://domain.com/la-estacion/landing` or `https://domain.com/menu/la-estacion`) directly from their company settings, and the platform must provide a dedicated view to manage, generate, copy, and monitor public links across all tenants.

We need an architecture that:
1. Allows each company administrator to configure their public `companyTag` / `slug` (e.g. `la-estacion`) with strict client-side validation (lowercase alphanumeric and hyphens).
2. Persists the custom slug in the Firestore `/companies/{companyId}` document with automatic indexing.
3. Provides a dedicated management view (`/dashboard/public-links`) where admins can preview, copy, test, and manage public links for their establishment, while superadmins can manage and audit links across all platform companies.
4. Integrates the exact "Configuración de Página Pública" card into `TenantSettingsView` (URL de la Tienda with prefix `${origin}/`, input `[slug]`, suffix `/landing`, and an official URL copy banner).
5. Supports dynamic resolution: public routes such as `/:companyTag/landing`, `/landing/:companyTag`, and `/menu/:companyTag` automatically resolve companies by either `companyTag` (slug) or raw `companyId`.
6. Automatically binds table QR codes generated in `TableQRGeneratorModal` to the customized slug when available.

## Decision Drivers
- **Brand Identity & White-labeling (ADR 008 & ADR 011):** Patrons and venue marketing require clean, memorable links for social media, physical menus, and table QR codes.
- **Tenant Autonomy (ADR 002):** Each tenant must be able to change their slug independently without database administrator intervention.
- **Slug Uniqueness & Sanitization:** Slugs must only contain `[a-z0-9-]` to prevent URL injection and encoding issues.
- **Backward Compatibility:** All existing links using raw `companyId` (e.g. `/menu/comp_123`) must continue working seamlessly alongside custom slugs.

## Architectural Design

### 1. Domain Model Expansion (`src/types/company.ts`)
Add optional fields to `Company`:
- `companyTag?: string;` // e.g. "la-estacion"
- `slug?: string;` // synonym for companyTag
- `website?: string;` // full computed URL e.g. "https://domain.com/la-estacion/landing"

### 2. Company Service Updates (`src/services/companyService.ts`)
- `fetchCompanyBySlugOrId(identifier: string)`:
  - First attempts direct document lookup via `doc(db, 'companies', identifier)`.
  - If not found, runs a query `query(collection(db, 'companies'), where('companyTag', '==', identifier), limit(1))` and `where('slug', '==', identifier)`.
- `updateCompanySlug(companyId: string, slug: string)`:
  - Sanitizes input: `slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '')`.
  - Computes `website: `${origin}/${slug}/landing``.
  - Updates Firestore document `/companies/{companyId}` with `companyTag`, `slug`, and `website`.

### 3. Tenant Settings Integration (`src/views/tenant/TenantSettingsView.tsx`)
- Embeds the "Configuración de Página Pública" card matching `auth-foundation`:
  - Input with domain prefix and `/landing` suffix.
  - Live feedback banner showing the official URL with a one-click copy button.
  - Saves along with company profile updates.

### 4. Dedicated Public Links Management View (`src/views/admin/PublicLinksManagementView.tsx`)
- Route: `/dashboard/public-links`
- Features:
  - Table of companies with custom slugs, public URLs, copy button, test link button, and QR code modal trigger.
  - Slug editor modal or inline configuration.
  - Filterable by superadmins across all companies; auto-scoped for tenant admins to their own company.

### 5. Routing & QR Code Integration
- In `src/App.tsx`, register public routes:
  - `/menu/:companyId`
  - `/landing/:companyTag`
  - `/:companyTag/landing`
- In `TableQRGeneratorModal.tsx`, resolve table URLs prioritizing `company.companyTag || company.slug || company.id`.

## Consequences
- **Positive:** Intuitive, white-label URLs for all establishments; seamless sharing on WhatsApp and social media; automatic integration with table QR codes.
- **Negative:** Requires an indexed Firestore query on `companyTag` when resolving public links by slug.

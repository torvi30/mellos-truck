# ADR 006: Deferred Creation of Vertical-Specific Security Rules (YAGNI)

## Date: 2026-10-24
## Status: Accepted

## Context
Our current `firestore.rules` file successfully secures the core multi-tenant architecture (`/companies` and `/users`). However, as this boilerplate scales into vertical-specific applications (e.g., restaurants, real estate, car rentals), the database will expand to include numerous new collections (e.g., `/properties`, `/orders`, `/inventory`). We must decide how to manage the security rules for these future collections within our base template.

## Decision
We will defer the creation of vertical-specific Firestore security rules until later (Just-In-Time development). The base boilerplate's `firestore.rules` will strictly contain the core RBAC (Role-Based Access Control) and tenancy logic. We will not preemptively write rules for hypothetical collections.

When cloning this boilerplate for a specific project, the development team (or AI agent) MUST define and append the necessary rules for the new collections at that exact moment, utilizing the existing `isSuperAdmin()` and `isAdminOf()` helper functions.

## Rationale
This decision strictly adheres to the **YAGNI (You Aren't Gonna Need It)** and **KISS** principles. Pre-defining rules for collections that do not yet exist in the base template would cause unnecessary bloat and confusion. Keeping the boilerplate's rule set minimal ensures it remains a clean, agnostic seed for any future SaaS.

## Consequences
- **Positive:** The boilerplate remains highly maintainable, clean, and truly agnostic.
- **Negative/Risk:** Developers cloning the boilerplate must explicitly remember to write robust security rules for every new collection they create. If forgotten, Firebase's default restrictive behavior (or worse, accidentally permissive rules) could cause issues.
- **Mitigation:** Every future feature expansion recorded in the `project-plan-and-tasks.md` (as mandated by ADR 005) MUST include a mandatory checklist item: "Write and deploy Firestore security rules for the new collections."
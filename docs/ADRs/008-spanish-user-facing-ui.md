# ADR 008: Spanish User-Facing Interface and Bilingual Architecture Standard

## Date: 2026-11-12
## Status: Accepted

## Context
ADR 004 established English as the Ubiquitous Language for the codebase to ensure international scalability, clean AI-agent interfaces, and standard engineering conventions. However, the commercial and operational target market for this Multi-Tenant SaaS Core consists of business owners, corporate executives, and tenant administrators whose native and professional working language is **Spanish**.

Delivering an English-only user interface creates friction for non-technical tenant administrators, degrades end-user adoption, and diminishes the commercial readiness of the product as a business foundation. Conversely, writing Spanish identifiers in source code or database schemas would degrade AI reasoning, tooling compatibility, and engineering maintainability.

## Decision
A strict separation of language layers is established:

1. **User Interface Presentation Layer (Spanish - Español Profesional):**
   - All end-user facing copy presented in browser viewports MUST be in Spanish.
   - This includes:
     - Navigation labels, menu headers, and breadcrumbs.
     - Form inputs, labels, placeholders, helper hints, and validation errors.
     - Action buttons, badges, status pills, and tooltip texts.
     - Modal dialog titles, descriptive instructions, and action prompts.
     - Feedback toast notifications, error banners, and empty state placeholders.

2. **Codebase, Architecture & Engineering Layer (English - ADR 004 Maintained):**
   - The Ubiquitous Language of the codebase remains strictly **English**.
   - This includes:
     - All TypeScript files, interfaces, types, enums, functions, and variables.
     - Database collections (`/companies`, `/users`), schema keys (`companyId`, `displayName`, `role`, `vertical`, `isActive`).
     - Architectural Decision Records (ADRs) and feature plans (`docs/plans/`).
     - Code comments and Git commit messages (with ADR 007 co-authorship).

## Consequences
- **Positive:** Delivers a native, high-conversion user experience for enterprise clients and business managers in Spanish-speaking markets.
- **Positive:** Preserves clean engineering integrity, zero-translation overhead in backend database queries, and seamless collaboration with AI coding agents.
- **Operational Requirement:** All existing views and layouts (`LoginView`, `DashboardLayout`, `OverviewView`, `AdminDashboardView`, `TenantSettingsView`, `UserProfileView`, `EmployeeWorkspaceView`, `SuperadminDashboardView`) will be updated to professional Spanish copy.


# ADR 002: Backend Elimination and Multi-Tenancy Strategy

## Date: 2026-10-24
## Status: Accepted

## Context
Multi-tenant architectures typically rely on a backend to validate permissions and manage users. We need absolute data isolation without incurring backend infrastructure costs at launch.

## Decision
1. We will use a **Client-side only approach** with a single standard Firebase Database/Auth instance. No Cloud Functions.
2. Data tenancy will be modeled using **Root-level collections** (`/companies`, `/users`) linked by a `companyId` attribute.

## Rationale
To strictly adhere to KISS, we drop the backend and any complex client-side multi-app hacks. Root collections allow `superadmin` to perform global analytical queries easily, while `admins` simply apply a `.where()` clause. 

## Consequences
- Every client query must explicitly include tenant filters.
- We cannot use Custom Claims. RBAC must be resolved at the database layer (See ADR 003).
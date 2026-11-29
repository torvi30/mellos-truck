# Agent Guidelines & Project Rules

## Ubiquitous Language & Git Workflow
- All code, variable names, types, comments, git commit messages, documentation, and ADRs must be written in **English**.
- **Mandatory Git Co-Author (ADR 007):** Every Git commit MUST include the following trailer:
  `Co-authored-by: Daniel Buitrago <17171887+jsdnlb@users.noreply.github.com>`

## Architecture & Technology Stack
- **Framework:** React Single Page Application (SPA) powered by Vite and TypeScript.
- **Styling:** Tailwind CSS.
- **Data & Server State:** TanStack Query (React Query) for all asynchronous Firestore operations.
- **Backend / BaaS:** Firebase Auth & Cloud Firestore.
- **Forbidden:** Do not introduce custom backend servers (Node/Express), Firebase Cloud Functions, or SSR frameworks (Next.js).

## Multi-Tenancy & Data Integrity
- Core entities reside in root-level collections: `/companies` and `/users`.
- Every Firestore query performed by standard users or tenant admins MUST include:
  `.where('companyId', '==', currentUser.companyId)`
- Only users with role `superadmin` are exempt from tenant filtering.

## Feature Planning Protocol
- **No implementation without documentation**: Any new feature or modification must first have a dedicated plan document in `docs/plans/NNN-<feature-name>.md`.
- Each plan must contain:
  1. Objectives & Context
  2. Architectural Decisions & ADR References
  3. Requirements
  4. Phased Task Checklist
  5. Execution Log / Record of What Was Done
- After implementation, the plan's checklist and execution record must be updated to document what was completed.

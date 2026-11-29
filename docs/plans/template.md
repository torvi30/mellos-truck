# Plan Template: [Feature or Milestone Name]

- **Plan ID:** `[e.g., 002-feature-name]`
- **Status:** `[Draft | Approved | In Progress | Completed]`
- **Creation Date:** `YYYY-MM-DD`
- **Last Updated:** `YYYY-MM-DD`

---

## 1. Context & Objectives
Briefly describe the purpose of this plan, the problem it solves, and the business/technical objectives.

## 2. Architectural Decisions & ADR References
Detail key architectural decisions and reference relevant Architecture Decision Records:
- **Relevant ADRs:**
  - [ADR 00X: Title](../ADRs/00X-title.md)
- **Design Decisions:**
  - Technical trade-offs made for this feature.
  - Alignment with KISS & multi-tenant isolation rules.

## 3. Requirements

### 3.1 Functional Requirements
- Requirement 1: ...
- Requirement 2: ...

### 3.2 Non-Functional Requirements & Constraints
- Data Tenancy: Tenant filtering rules and collection structure.
- Security: Firestore security rules impact.
- Performance / Free-tier optimization.

## 4. Implementation Task Breakdown

### Phase 1: [Phase Name]
- [ ] **1.1** Task description.
- [ ] **1.2** Task description.

### Phase 2: [Phase Name]
- [ ] **2.1** Task description.
- [ ] **2.2** Task description.

## 5. Security & Verification Checklist
- [ ] Every Firestore query for non-superadmin includes `.where('companyId', '==', currentUser.companyId)`.
- [ ] Firestore security rules updated and verified (if new collections/fields were added).
- [ ] Error handling and loading states implemented for all async operations.
- [ ] TypeScript types strictly defined with zero `any`.

## 6. Execution Log (What Was Done)
*To be filled out during and after execution:*
- **[Date]:** Summary of changes made, files created/modified, and verification results.

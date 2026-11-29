# Plan 006: Google Auth Account Selection & Confirmation Prompt

- **Plan ID:** `006-google-auth-account-selection`
- **Status:** `Completed`
- **Creation Date:** 2026-11-01
- **Last Updated:** 2026-11-01

---

## 1. Context & Objectives
When a user clicks "Continue with Google" (`signInWithPopup`), Google OAuth by default reuses any active session in the browser and completes the flow without asking the user to choose or confirm which account they want to use. This causes the OAuth popup to flash and instantly proceed, skipping the standard account chooser and confirmation step expected by users.

### Root Cause
`GoogleAuthProvider` in `src/lib/firebase.ts` was instantiated without custom OAuth parameters. Without `prompt: 'select_account'`, Google assumes consent and auto-selects the existing authenticated Google session.

### Objectives
1. Configure `GoogleAuthProvider` with `prompt: 'select_account'` so the user is always presented with the Google account chooser and confirmation prompt before entering the application.
2. Ensure full compatibility with the existing Firebase Authentication flow, persistence, and profile creation.

---

## 2. Architectural Decisions & ADR References
- **Relevant ADRs:**
  - [ADR 001: Stack & Architecture](../ADRs/001-stack-and-architecture.md)
  - [ADR 004: Language Conventions](../ADRs/004-language-conventions.md)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)
- **Design Decisions:**
  - Standard OAuth parameter `prompt: 'select_account'` ensures deterministic behavior across multiple accounts and shared devices without breaking single-sign-on semantics.

---

## 3. Requirements

### 3.1 Functional Requirements
- When the user triggers Google Sign-In, the Google popup must display the standard account selection / confirmation screen even if an active session exists in the browser.

### 3.2 Non-Functional Requirements & Constraints
- Zero external package dependencies.
- Strict TypeScript validation.
- English documentation and code conventions per ADR 004.

---

## 4. Implementation Task Breakdown

### Phase 1: Google Auth Provider Configuration
- [x] **1.1** Update `src/lib/firebase.ts` to set custom parameters on `googleProvider` with `prompt: 'select_account'`.

### Phase 2: Verification & Quality Assurance
- [x] **2.1** Run TypeScript compilation check (`npx tsc --noEmit` / `tsc -b`).
- [x] **2.2** Verify application bundle build / type consistency.
- [x] **2.3** Commit changes with mandatory git co-author trailer per ADR 007.

---

## 5. Security & Verification Checklist
- [x] Every Firestore query for non-superadmin includes `.where('companyId', '==', currentUser.companyId)`.
- [x] Auth state and token verification remain strictly managed via Firebase Auth.
- [x] TypeScript types strictly defined with zero `any`.
- [x] Mandatory Git Co-Author included in commit.

---

## 6. Execution Log (What Was Done)
- **2026-11-01:**
  - Configured `googleProvider.setCustomParameters({ prompt: 'select_account' })` in `src/lib/firebase.ts` to enforce the standard Google account chooser and user confirmation step during OAuth popup authentication.
  - Verified TypeScript compilation with `npx tsc -b` (completed with 0 errors).
  - Committed changes adhering to ADR 004 (English language) and ADR 007 (mandatory git co-author trailer).

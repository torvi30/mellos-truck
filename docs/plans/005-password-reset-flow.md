# Plan 005: Password Reset Flow (Self-Service Recovery)

- **Plan ID:** `005-password-reset-flow`
- **Status:** `Completed`
- **Creation Date:** 2026-10-30
- **Last Updated:** 2026-10-30

---

## 1. Context & Objectives
Users need a self-service password recovery flow directly from the authentication interface when they forget their account password.

### Objectives
1. **Firebase Auth Integration:** Integrate Firebase Auth `sendPasswordResetEmail(auth, email)` within `authService.ts` and `AuthContext.tsx`.
2. **UI Recovery Workflow:** Extend [LoginView.tsx](file:///home/victor/Documentos/auth/src/views/auth/LoginView.tsx) with a "Forgot Password?" trigger, a dedicated password recovery form, confirmation messaging, and smooth return to the sign-in screen.
3. **Transparent Feedback:** Handle errors gracefully (e.g., `auth/user-not-found`, `auth/invalid-email`) and provide friendly notifications.

---

## 2. Architectural Decisions & ADR References
- **ADR References:**
  - [ADR 002: Single Standard Firebase App Instance](../ADRs/002-single-standard-firebase-app-instance.md)
  - [ADR 004: Language Conventions](../ADRs/004-language-conventions.md)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)
- **Key Decisions:**
  - Direct client-side invocation of Firebase Auth's standard password recovery email. No backend servers required.

---

## 3. Requirements

### 3.1 Functional Requirements
- Add `resetPassword(email: string): Promise<void>` in `authService.ts` and expose it via `AuthContext`.
- Add a "Forgot Password?" link on the Sign In form.
- Provide a clean modal or sub-view in `LoginView` prompting the user for their registered email address.
- Display a clear success state informing the user that an email with recovery instructions has been dispatched.

### 3.2 Non-Functional Requirements
- Maintain TypeScript strictness (zero `any`).
- Provide clear accessibility and loading states.

---

## 4. Implementation Task Breakdown

### Phase 1: Service & Context Updates
- [x] **1.1** Implement `resetPassword(email)` in `src/services/authService.ts`.
- [x] **1.2** Expose `sendPasswordReset` in `src/types/auth.ts` and `src/context/AuthContext.tsx`.

### Phase 2: LoginView UI Enhancement
- [x] **2.1** Add `reset` mode to `LoginView.tsx`.
- [x] **2.2** Add "Forgot password?" button to the Sign In card.
- [x] **2.3** Render email input and submit button for recovery with success acknowledgment.

### Phase 3: Verification & Commit
- [x] **3.1** Run `npm run build` and `npm run lint`.
- [x] **3.2** Commit with ADR 007 co-author trailer and push to master.

---

## 5. Security & Verification Checklist
- [x] Password reset invokes genuine Firebase Auth recovery without mock bypass.
- [x] Mandatory Git Co-Author included in commit.

---

## 6. Execution Log (What Was Done)
- **2026-10-30:**
  - Implemented `resetPassword(email)` using `sendPasswordResetEmail(auth, email)` in `src/services/authService.ts`.
  - Updated `AuthContextType` and `AuthContext.tsx` to expose `resetPassword`.
  - Added dedicated `forgot` view state in `src/views/auth/LoginView.tsx`:
    - Added "Forgot password?" link on the Sign In form.
    - Added recovery email input and "Send Recovery Email" action button.
    - Added success acknowledgment alert informing the user that the recovery email was dispatched.
    - Added "Back to Sign in" navigation trigger.
  - Verified 0 warnings / 0 errors in `oxlint` and `tsc -b && vite build`.

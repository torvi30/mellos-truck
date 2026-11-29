# Plan 004: Real Firebase Auth & Firebase Storage Integration

- **Plan ID:** `004-real-firebase-auth-and-storage`
- **Status:** `Completed`
- **Creation Date:** 2026-10-24
- **Last Updated:** 2026-10-24

---

## 1. Context & Objectives
When clicking "Iniciar con Google" (Sign in with Google), the application was immediately redirecting to the dashboard without performing actual credential verification against Firebase Auth. 

### Root Cause
1. `AuthContext.tsx` contained mock fallback logic that caught Firebase Auth errors (such as popups closed, unauthorized domains, or missing configuration) and automatically fabricated a mock user session in `localStorage` under `saas_demo_user`.
2. Initial component state read from `localStorage.getItem('saas_demo_user')`, causing persistent fake logins that bypassed Firebase's `onAuthStateChanged` stream.

### Objectives
1. **Strict Firebase Authentication:** Remove all simulation fallbacks. The application must only authenticate through real Firebase Auth (`signInWithPopup`, `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`).
2. **Cloud Storage Activation:** Implement a robust `storageService` wrapping Firebase Storage (`oriente-auth.firebasestorage.app`) for uploading user avatars and tenant logos.
3. **Firestore User Sync:** When a real user authenticates, retrieve or create their real Firestore document under `/users/{uid}`.
4. **Transparent Error Handling:** Surface real Firebase error codes to the user with actionable instructions (e.g. unauthorized domain, popup closed, provider disabled in Firebase console).
5. **Account Creation / Registration Support:** Allow users to register with Email & Password directly in the UI if they prefer not to use Google Auth.

---

## 2. Architectural Decisions & ADR References
- **ADR References:**
  - [ADR 001: Client-Side Architecture & Firestore Schema](../ADRs/001-client-side-architecture-and-firestore-schema.md)
  - [ADR 002: Single Standard Firebase App Instance](../ADRs/002-single-standard-firebase-app-instance.md)
  - [ADR 003: TanStack Query for Async State Management](../ADRs/003-tanstack-query-for-async-state.md)
  - [ADR 004: Language Conventions](../ADRs/004-language-conventions.md)
  - [ADR 007: Mandatory Git Co-Author](../ADRs/007-git-coauthorship-convention.md)
- **Key Decisions:**
  - **Zero-Mock Policy:** Remove all mock login pathways. Authentication state is strictly managed via `onAuthStateChanged`.
  - **Storage Paths Convention:**
    - User Avatars: `/avatars/{uid}/{filename}`
    - Tenant Logos: `/tenants/{companyId}/{filename}`

---

## 3. Requirements

### 3.1 Functional Requirements
- **Google Sign-In:** Must invoke `signInWithPopup(auth, googleProvider)`. If the user cancels or Firebase fails, stay on the login screen and show the error.
- **Email Sign-In & Sign-Up:** Support both logging in and registering with Email + Password via Firebase Auth.
- **Session Cleanup:** Wipe legacy demo keys (`saas_demo_user`) from `localStorage` on boot.
- **Firebase Storage Upload:** Implement `uploadFile` service in `src/services/storageService.ts` to upload avatars and tenant logos to Firebase Storage and retrieve the public download URL.
- **Profile & Logo Integration:** Allow users to upload and preview their avatar in `UserProfileView`, and tenant admins to upload company logos in `TenantSettingsView`.

### 3.2 Non-Functional Requirements
- **Security:** Ensure file uploads validate file type (images only: JPEG, PNG, WebP) and enforce a maximum size limit (e.g., 2MB).
- **TypeScript Strictness:** Strict typing for all auth and storage operations, 0 `any` types.

---

## 4. Implementation Task Breakdown

### Phase 1: Storage Service & Extended Types
- [x] **1.1** Create `src/services/storageService.ts` utilizing `firebase/storage` (`ref`, `uploadBytes`, `getDownloadURL`, `deleteObject`).
- [x] **1.2** Extend `UserProfile` and `Company` interfaces with `avatarUrl` and `logoUrl`.

### Phase 2: Refactor Auth Context & Services (Zero-Mock Elimination)
- [x] **2.1** Remove `DEMO_USER_KEY` and all mock fallbacks in `src/context/AuthContext.tsx`.
- [x] **2.2** Add `registerWithEmail` to `authService.ts` and `AuthContext.tsx`.
- [x] **2.3** Ensure `onAuthStateChanged` creates a proper default `/users/{uid}` profile in Cloud Firestore if the user doesn't already exist.
- [x] **2.4** Ensure all auth errors propagate cleanly to the UI.

### Phase 3: Login & Registration View Enhancement
- [x] **3.1** Remove developer mock quick-access buttons in `src/views/auth/LoginView.tsx`.
- [x] **3.2** Add Sign-In vs Sign-Up tab/toggle with name input for registration.
- [x] **3.3** Map Firebase error codes to friendly, actionable messages.

### Phase 4: Storage Integration in User Profile & Tenant Settings
- [x] **4.1** Add avatar file picker and Firebase Storage upload in `UserProfileView.tsx`.
- [x] **4.2** Add company logo file picker and Firebase Storage upload in `TenantSettingsView.tsx`.

### Phase 5: Verification & Quality Assurance
- [x] **5.1** Validate TypeScript build (`tsc -b`).
- [x] **5.2** Validate linting (`oxlint`).
- [x] **5.3** Create git commit with mandatory co-author trailer.

---

## 5. Security & Verification Checklist
- [x] No fake login simulation in `AuthContext` or `LoginView`.
- [x] Firebase Storage uploads validate file MIME type and size.
- [x] Unauthenticated users cannot access dashboard or tenant routes.
- [x] Mandatory Git Co-Author included in commit.

---

## 6. Execution Log (What Was Done)
- **2026-10-24:**
  - Created `src/services/storageService.ts` with helper methods (`uploadFile`, `uploadUserAvatar`, `uploadCompanyLogo`, `deleteStorageFile`).
  - Extended `UserProfile` (`src/types/auth.ts`) with `avatarUrl` and `Company` (`src/types/company.ts`) with `logoUrl`.
  - Refactored `src/context/AuthContext.tsx`:
    - Completely deleted `DEMO_USER_KEY` and mock catch blocks.
    - Added automated cache-busting to purge legacy `saas_demo_user` entries from `localStorage`.
    - Integrated real `registerWithEmail` and `updateAvatarUrl`.
    - Allowed real Firebase errors (`auth/popup-closed-by-user`, `auth/unauthorized-domain`, etc.) to surface to UI without bypassing verification.
  - Refactored `src/views/auth/LoginView.tsx`:
    - Removed quick demo access buttons.
    - Implemented unified Sign In and Create Account toggle with real Firebase authentication.
    - Added human-readable Firebase error message mapping.
  - Updated `src/views/user/UserProfileView.tsx` with live avatar upload to Cloud Storage bucket `oriente-auth.firebasestorage.app`.
  - Updated `src/views/tenant/TenantSettingsView.tsx` with tenant logo upload to Cloud Storage.
  - Updated `src/layouts/DashboardLayout.tsx` to display real avatar image from Firebase Storage.
  - Verified 0 warnings and 0 errors across linter (`oxlint`) and TypeScript build (`tsc -b && vite build`).

# Plan 018: Firestore Rules Cloud Deployment & Number Input UX Fix

## 1. Objectives & Context
The user reported two critical issues:
1. **"no me deja crear categorias" (`Missing or insufficient permissions.`):**
   When attempting to save a category, Firestore returned `FirebaseError: Missing or insufficient permissions.`.
   *Root Cause:* While `firestore.rules` was modified locally, it had never been deployed to Google Cloud Firestore servers via Firebase CLI (`bares-company` lacked `firebase.json` and `.firebaserc`). Cloud Firestore was executing default rules that rejected client writes to `/menu_categories`. Additionally, email comparison in security rules lacked `.lower()` case normalization.
2. **"cuando quiero poner la ubicacion no me deja borrar el 0 que trae por dfecto":**
   When trying to set the position/order ("Orden de visualización"), the user could not delete the `0`.
   *Root Cause:* `catForm.sortOrder` was initialized to `0` and updated with `Number(e.target.value)`. When backspacing the input, `e.target.value` becomes `""`, which `Number("")` immediately coerces back to `0`.

---

## 2. Architectural Decisions & ADR References
- **Rules Deployment Infrastructure:** Include `.firebaserc` (targeting `bares-company`) and `firebase.json` (pointing to `firestore.rules`) in repository tracking so rules can be deployed directly to Google Cloud.
- **Case-Insensitive Superadmin Verification:** Use `request.auth.token.email.lower()` in Firestore rules to guarantee that Google OAuth tokens with uppercase or mixed-case emails match `PLATFORM_SUPERADMIN_EMAILS`.
- **Fluid Number Input UX:** In React controlled number inputs, support `number | string` form state so users can freely erase inputs to empty string (`""`) and type their desired number. Default `sortOrder` to `categories.length + 1` instead of `0`.

---

## 3. Requirements
1. **Cloud Security Rules Deployment**:
   - Add `.firebaserc` and clean `firebase.json`.
   - Update `firestore.rules` with case-insensitive `request.auth.token.email.lower()` and safe `comp_global` fallback.
   - Deploy rules to Firebase Cloud Firestore using `firebase deploy --only firestore:rules`.
2. **Input UX Fix in `MenuView.tsx` & `TablesView.tsx`**:
   - Allow `sortOrder` in `CategoryFormState` to be `number | string`.
   - In `openCreateCategory`, default `sortOrder` to `(categories.length + 1).toString()`.
   - In `Input` `onChange`, preserve `e.target.value` as string when empty, converting to number on submit.
   - Apply the same UX pattern to `itemForm` (price and sortOrder) and `TablesView.tsx` (number and capacity).
3. **Verification**:
   - Zero TypeScript compilation errors (`tsc -b`, `npm run build`).
   - Successful rule deployment in Google Cloud.

---

## 4. Phased Task Checklist
- [x] Phase 1: Draft Plan 018 and register in catalog.
- [x] Phase 2: Refine `firestore.rules` with `.lower()` and deploy to Google Cloud.
- [x] Phase 3: Fix number input UX in `MenuView.tsx` and `TablesView.tsx`.
- [x] Phase 4: Configure `firebase.json` and `.firebaserc`.
- [x] Phase 5: Verify build (`tsc -b`, `npm run build`).
- [x] Phase 6: Document execution log, commit, and push.

---

## 5. Execution Log / Record of What Was Done
- Drafted Plan 018 and registered in catalog (`docs/plans/README.md`).
- Created `.firebaserc` (targeting project `bares-company`) and configured `firebase.json` for `firestore.rules`.
- Refined `firestore.rules` with case-insensitive `request.auth.token.email.lower()` against designated platform superadmin emails, added `comp_global` fallback for tenant checks, and deployed rules to Cloud Firestore servers with `firebase deploy --only firestore:rules`.
- Resolved the number input UX bug where the default `0` could not be deleted:
  - Updated `CategoryFormState` and `ItemFormState` in `MenuView.tsx` to support `number | string`.
  - Defaulted category `sortOrder` to `(categories.length + 1).toString()` and item `sortOrder` to `(catItemCount + 1).toString()`.
  - Updated input change handlers to preserve empty strings on backspace, converting to integers cleanly upon submission.
  - Applied the same UX pattern to `TablesView.tsx` for table number and capacity inputs.
- Verified TypeScript build (`tsc -b && vite build`) with zero errors.

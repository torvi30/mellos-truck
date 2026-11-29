# Plan 021: Resilient Lazy View Loading & Default Exports

## 1. Objectives & Context
The user encountered an Error Boundary screen:
"Se produjo un error en la vista: Element type is invalid. Received a promise that resolves to: undefined. Lazy element type must resolve to a class or function."
This occurred because `React.lazy()` loaders in `App.tsx` were strictly binding to `m.ViewName`. During hot module replacement (HMR), dynamic bundling, or module resolution nuances in React 19 / Vite, if `m.ViewName` is missing from the module namespace (or wrapped in `default`), React receives `{ default: undefined }` and crashes.

## 2. Architectural Decisions & ADR References
- **ADR 003 (Core Architectural Enhancements & Scalability Utilities)**: Lazy-loaded route architecture.
- **KISS & Defensive Programming**: Implement a centralized `lazyComponent` helper that inspects both `mod[namedExport]` and `mod.default`, preventing `undefined` resolutions.
- Provide both `export const View` and `export default View` on all route views for universal bundler compatibility.

## 3. Requirements
- Implement `lazyComponent` utility in `src/App.tsx`.
- Add `export default` to all views in `src/views/**`.
- Verify full TypeScript compilation and Vite production build.
- Guide user to click "Recargar Página" or refresh browser to clear any cached HMR promise.

## 4. Phased Task Checklist
- [x] Phase 1: Implement `lazyComponent` loader in `src/App.tsx`.
- [x] Phase 2: Add `export default` to all view components in `src/views/**`.
- [x] Phase 3: Verify TypeScript compilation and Vite build (`npx tsc -b && npm run build`).
- [x] Phase 4: Commit changes with mandatory co-author trailer and document execution log.

## 5. Execution Log / Record of What Was Done
1. **Identified Root Cause**:
   - The Vite dev server had accumulated hundreds of HMR updates over a 21-hour session. When files were modified, React 19's `lazy()` received a promise resolving to `undefined` during dynamic import resolution.
2. **Defensive Lazy Component Loader**:
   - Replaced fragile direct `.then((m) => ({ default: m.ViewName }))` with `lazyComponent` helper in `src/App.tsx`.
   - The helper safely checks `mod[namedExport] || mod.default` and throws a descriptive error if neither exists.
3. **Dual Exports Across All Route Views**:
   - Added `export default` alongside `export const` across all 15 view components in `src/views/**`.
4. **Validation & Dev Server Clean Restart**:
   - `npx tsc -b && npm run build` passed with 0 errors in 534ms.
   - Restarted Vite dev server cleanly.

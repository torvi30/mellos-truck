# Plan 016: TypeScript VS Code and Client Types Resolution

## 1. Objectives & Context
The user observed three diagnostic errors in VS Code / Antigravity IDE:
1. `tsconfig.app.json` [Ln 1, Col 1]: `Cannot find type definition file for 'node'.`
2. `tsconfig.app.json` [Ln 1, Col 1]: `Cannot find type definition file for 'vite/client'.`
3. `src/types/company.ts` [Ln 1, Col 32]: `Cannot find module 'firebase/firestore' or its corresponding type declarations.`

### Root Causes
1. **Misconfigured `compilerOptions.types` in `tsconfig.app.json`**:
   `tsconfig.app.json` contained `"types": ["vite/client", "node"]`. In TypeScript, `types` refers to packages in `node_modules/@types`. `"vite/client"` is not an `@types` package name, but rather an ambient type declaration file inside the `vite` package (`vite/client.d.ts`). Specifying `"vite/client"` causes TypeScript's type lookup to fail with `Cannot find type definition file for 'vite/client'.` and invalidates the resolution scope for subsequent entries.
2. **Missing `src/vite-env.d.ts`**:
   Vite projects require `src/vite-env.d.ts` containing `/// <reference types="vite/client" />` and ambient environment variable interfaces. Omission of this file forces reliance on hacky `compilerOptions.types` declarations.
3. **Node Types Pollution in Browser Client**:
   The client-side browser app should not include `@types/node` globally; node types belong to `tsconfig.node.json` (for `vite.config.ts`).
4. **Broken Module Resolution Pipeline in IDE**:
   Because `tsconfig.app.json` failed compilation at line 1, the IDE's TypeScript language server failed downstream module resolution for files inside `src/` (such as `firebase/firestore` in `company.ts`).
5. **IDE Bundled vs Workspace TypeScript Mismatch**:
   Antigravity IDE runs a bundled TypeScript version (5.9.3) rather than the project's installed workspace TypeScript (6.0.3). Adding `.vscode/settings.json` instructs the IDE to use `node_modules/typescript/lib`.

---

## 2. Architectural Decisions & ADR References
- Standard Vite TypeScript configuration conventions: Use `src/vite-env.d.ts` with triple-slash references for Vite client types, and allow automatic discovery of `@types` for client libraries.
- Explicit `.vscode/settings.json` workspace TSDK configuration to ensure seamless IDE diagnostic fidelity with the CLI compiler.

---

## 3. Requirements
- Remove `"types": ["vite/client", "node"]` from `tsconfig.app.json`.
- Create `src/vite-env.d.ts` with `/// <reference types="vite/client" />` and typed `ImportMetaEnv`.
- Create `.vscode/settings.json` pointing `typescript.tsdk` to `node_modules/typescript/lib`.
- Verify clean compilation via `tsc -b` and clean build via `npm run build`.

---

## 4. Phased Task Checklist
- [x] Phase 1: Define Plan 016 and register in `docs/plans/README.md`.
- [x] Phase 2: Create `src/vite-env.d.ts` with ambient Vite client and environment declarations.
- [x] Phase 3: Update `tsconfig.app.json` removing the invalid `types` property.
- [x] Phase 4: Create `.vscode/settings.json` with workspace TypeScript SDK settings.
- [x] Phase 5: Validate with `tsc -b`, `npm run build`, and test TSServer diagnostics.
- [x] Phase 6: Document execution log, commit, and push.

---

## 5. Execution Log / Record of What Was Done
- Created `docs/plans/016-typescript-vscode-and-client-types-resolution.md` and cataloged in `docs/plans/README.md`.
- Created `src/vite-env.d.ts` providing `/// <reference types="vite/client" />` and explicit interface augmentation for `ImportMetaEnv` and `ImportMeta`.
- Removed `"types": ["vite/client", "node"]` from `tsconfig.app.json` to eliminate invalid type lookup errors for `vite/client` and prevent client global scope pollution from `@types/node`.
- Configured `.vscode/settings.json` with `"typescript.tsdk": "node_modules/typescript/lib"` to align IDE TSServer execution with the workspace TypeScript version.
- Verified compilation via `npx tsc -b --verbose`, full production build via `npm run build`, and programmatic diagnostic inspection with IDE bundled TypeScript—confirming 0 errors across all files.

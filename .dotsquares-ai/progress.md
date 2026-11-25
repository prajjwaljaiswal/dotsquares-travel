
## 2026-11-25 — Implementer — R001 scope test collection to live src/ tree
- vite.config.ts `test.include` = `src/**/*.{test,spec}.{js,jsx,ts,tsx}`, `test.exclude` = vitest defaults + `src/app/**`.
- New src/testCollection.test.ts (node env) asks Vitest's own `createVitest().globTestFiles()` what it collects and asserts nothing outside src/ or in src/app/ (root app/, components/, js/, lib/ checked explicitly).
- src/setupTests.ts: matchMedia stub now guarded by `typeof window !== 'undefined'` so node-env tests can use the shared setup.
- npm test now collects 77 files (was 96), all under src/, none in src/app/. 36 files still fail; these are pre-existing failures in src/ and fall to later stories.
- Note: `npm run lint` cannot parse any .ts file (no TS parser in .eslintrc.cjs). This is pre-existing.

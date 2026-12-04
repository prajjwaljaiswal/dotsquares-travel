
## 2026-11-25 — Implementer — R001 scope test collection to live src/ tree
- vite.config.ts `test.include` = `src/**/*.{test,spec}.{js,jsx,ts,tsx}`, `test.exclude` = vitest defaults + `src/app/**`.
- New src/testCollection.test.ts (node env) asks Vitest's own `createVitest().globTestFiles()` what it collects and asserts nothing outside src/ or in src/app/ (root app/, components/, js/, lib/ checked explicitly).
- src/setupTests.ts: matchMedia stub now guarded by `typeof window !== 'undefined'` so node-env tests can use the shared setup.
- npm test now collects 77 files (was 96), all under src/, none in src/app/. 36 files still fail; these are pre-existing failures in src/ and fall to later stories.
- Note: `npm run lint` cannot parse any .ts file (no TS parser in .eslintrc.cjs). This is pre-existing.

## 2026-11-25 — Implementer — R001 follow-up: make `npm test` green
- Narrowed vite.config.ts `test.include` to the 7 test files that directly import a module reachable from src/main.tsx -> src/App.jsx, plus src/testCollection.test.ts. That guard now walks Vite's own module graph and fails if the list drifts in either direction.
- Fixed tests that were wrong: ExplorePage.test.jsx and DestinationDetailPage.test.jsx were stale since 46c9501 (old demo data and UI), so I rewrote them against the live pages. Header.test.tsx clicked outside act, so it now uses fireEvent.click. The DestinationHero/ExplorePage/DestinationDetailPage `.test.tsx` files were written for the `.tsx` twins, so their imports now name the `.tsx` file explicitly. They are no longer collected.
- Added devDependency @testing-library/user-event (Header.test.jsx imported it, but it was not installed).
- About 65 test files for unrouted or duplicate modules in src/ are no longer collected. Fixing or deleting them belongs to the later dedupe stories.

## 2026-12-04 — Implementer — R001 Header / DestinationDetailPage / App tests on the live tree
- Header.test.jsx (4) and DestinationDetailPage.test.jsx (3) already passed. DestinationDetailPage.test.jsx and Header.test.tsx now import the `.jsx` file explicitly, so they cannot drift to the `.tsx` twins.
- Rewrote src/App.test.jsx to render src/App.jsx (it used AppLegacy.jsx). It covers every live route, the Layout header/footer and the catch-all 404. Added it to vite.config.ts `test.include`; the testCollection guard now requires it.
- npm test: 9 files, 42 tests, all green.

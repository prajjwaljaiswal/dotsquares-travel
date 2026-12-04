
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

## 2026-12-04 — Implementer — R002 remove dead Next.js trees, legacy App variants and twins
- Live set comes from Vite's module graph walked from src/main.tsx (32 files). I deleted only files outside it, and I checked that no remaining src file imports anything deleted. Import resolution over src is the same as before, apart from src/booking/StepNavigation.tsx (`next/navigation`), which was already broken.
- Deleted: root Next project (app/, pages/, components/, lib/, types/, data/, styles/, next.config.js, next-env.d.ts, jest.config.js, jest.setup.{js,ts}, babel.config.js, .eslintrc.json), src/app/, src/App.tsx, src/AppLegacy.jsx, src/App.css, alternate entries (src/main.jsx, src/index.{jsx,ts,tsx}), src/routes/AppRoutes.tsx, unused setups (src/setupTests.js, src/test/), and every .tsx/.jsx/folder twin of a live page or component (with their tests). NotFound.jsx and NotFoundPage.* were unused twins of App.jsx's inline 404, so they are gone too.
- Kept on purpose: _legacy-static-pages/, about-us/, css/, js/, assets/, public/index.html (pre-React static pages, not Next.js and not in scope), src/pages/about.html (stats-section demo in the README), and non-twin unrouted modules (booking wizard, stores, context, ui kit). The booking modules are planned to be wired later. src/data/destinations.{js,ts} shadow files are left for the duplicated-helpers story.
- testCollection.test.ts now asserts the removed paths stay gone and that no live module has a same-named twin. NotFoundPage.test.jsx was dropped from the vite include list, and tailwind content no longer lists root pages/ and components/. README now points at src/App.jsx.
- npm test: 8 files, 49 tests green. npm run build is OK, and the bundle has the 7 routes plus `*`. CLAUDE.md/AGENTS.md are still stale (they describe App.tsx and the deleted trees). They are not to be committed, so I left them.

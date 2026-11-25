# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev            # start Vite dev server (0.0.0.0:5173)
npm run build           # production build (vite build)
npm run preview         # preview a production build (127.0.0.1:5173)
npm test                # run the full vitest suite once
npx vitest              # watch mode
npx vitest run path/to/File.test.tsx        # run a single test file
npx vitest run -t "test name substring"      # run tests matching a name
npm run lint             # eslint over src/**/*.{js,jsx,ts,tsx}
npm run format            # prettier --write .
npm run format:check       # prettier --check .
```

There is no `npm start`/`next dev` — `next` is not a project dependency despite `next.config.js` and an `app/` directory existing (see "Parallel, unused trees" below).

## Architecture

### The app that actually runs

Vite serves root `index.html`, which loads `src/main.tsx`. The real component tree is:

```
src/main.tsx → src/App.tsx → src/components/Layout.tsx
                            → react-router-dom routes → src/pages/{HomePage,ExplorePage,PackagesPage,
                              DestinationDetailPage,PackageDetailPage,About,Contact}.tsx
```

Path alias `@/*` → `src/*` (defined in `tsconfig.json` and `vite.config.ts`).

**The booking wizard (`src/booking/`, `src/store/booking/`, `src/store/search/`) is built but not routed** — `src/App.tsx` has no `/booking` route. Those modules are currently only referenced from `src/app/booking/...` (see below), which Vite never serves. If asked to wire up or fix booking, you likely need to add a route in `src/App.tsx`, not just fix the isolated modules.

### Parallel, unused trees — do not assume these run

This repo accumulated several independent rebuild attempts side by side. Before editing anything, check which tree you're in:

- **`src/`** (Vite + React Router, `.tsx`) — the live app, described above.
- **`src/app/`** — a second, nested Next.js App-Router-style tree (`layout.tsx`, `page.tsx`, `providers.tsx`) that duplicates parts of `src/`. Not served by Vite.
- **Root `app/`, `pages/`, `components/`, `lib/`** — a third, top-level Next.js project (`next.config.js`, `.eslintrc.json` with `next/core-web-vitals`, `jest.config.js` using `next/jest`). `next` isn't even installed as a direct dependency, and no npm script invokes it.
- **`_legacy-static-pages/`, `about-us/`, root `index.html`'s sibling static pages, `css/`, `js/`** — pre-React static HTML/CSS/vanilla-JS pages, standalone from the SPA.

Within the live `src/` tree itself, many modules exist in duplicate: e.g. `src/pages/Home.jsx` and `Home.tsx` and `HomePage.jsx`/`HomePage.tsx`, `src/components/Header.jsx`/`Header.tsx`, `src/App.jsx`/`src/AppLegacy.jsx`/`src/App.tsx`. **Only `src/App.tsx` is imported by `src/main.tsx`**, and Vite resolves bare imports (`./App`, `./components/Header`) to the `.tsx` file when both extensions exist. When a task touches a component/page that has multiple same-named variants, check `src/App.tsx`'s route table (or trace the import chain) to find which file is actually reachable before editing — editing the unreferenced twin will look like it worked but change nothing at runtime.

### Testing

**Current state (overrides the paragraph below):** `vite.config.ts` `test.include` is an explicit allowlist of tests that directly import a module reachable from `src/main.tsx` → `src/App.jsx`; `src/testCollection.test.ts` fails if a new live-tree test isn't added to that list (or a listed one stops importing live code). Note Vite resolves `.jsx` before `.tsx`, so `App.jsx` (not `App.tsx`) is live, and a bare `./X` import in a `.test.tsx` hits `X.jsx` — import `./X.tsx` explicitly when a test targets the `.tsx` twin.

`npm test` runs vitest over the *entire* repo (not just `src/`), so it also collects tests under the unused `app/`, `src/app/`, `components/`, and legacy `js/*.test.js` trees. The suite currently has a large number of pre-existing failures (roughly a third of test files) concentrated in those dead/duplicate trees and in orphaned `src/` modules that were never wired into `App.tsx` (e.g. `src/store/search`, several `src/components/*` variants). Don't treat pre-existing failures outside the file(s) you touched as regressions you caused — confirm a test belongs to the live `src/App.tsx` tree before investigating it as a bug.

Test environment is jsdom, set up via `src/setupTests.ts` (configured in `vite.config.ts`), using `@testing-library/react` + `@testing-library/jest-dom`. `jest.config.js`/`jest.setup.js` exist only for the unused root Next.js tree and aren't part of the `npm test` path.

### Styling

Tailwind CSS (`tailwind.config.cjs`) plus per-component CSS/CSS-module files coexist. Placeholder design tokens (brand colors, neutral scale) are documented in `docs/design-tokens.md` and defined under `theme.extend` in the Tailwind config — they're explicitly temporary stand-ins pending real brand assets.

// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { createVitest } from 'vitest/node';
import type { Vitest } from 'vitest/node';

const root = path.resolve(__dirname, '..');
const SELF = 'src/testCollection.test.ts';
const ALL_SRC_TESTS = 'src/**/*.{test,spec}.{js,jsx,ts,tsx}';
const SCRIPT_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx'];
const REMOVED_PATHS = [
  'src/App.tsx',
  'src/AppLegacy.jsx',
  'src/main.jsx',
  'src/routes',
  'src/app',
  'app',
  'pages',
  'components',
  'lib',
  'next.config.js',
  'jest.config.js',
  'babel.config.js',
  '.eslintrc.json',
];

function toRelative(file: string): string {
  return path.relative(root, file).split(path.sep).join('/');
}

function isSourceModule(file: string | null): file is string {
  return !!file && toRelative(file).startsWith('src/') && !/\.(css|svg|png|jpe?g|webp)$/.test(file);
}

async function withVitest<T>(
  include: string[] | undefined,
  run: (vitest: Vitest) => Promise<T>,
): Promise<T> {
  const vitest = await createVitest(
    'test',
    { root, watch: false, ...(include ? { include } : {}) },
    { server: { ws: false } },
  );
  try {
    return await run(vitest);
  } finally {
    await vitest.close();
  }
}

async function globTests(vitest: Vitest): Promise<string[]> {
  const specs = await vitest.globTestFiles();
  return specs.map(([, file]) => toRelative(file)).sort();
}

// Uses Vite's own transform and resolver, so extension order (.js, .ts, .jsx, .tsx) and
// file-over-directory resolution match exactly what the dev server and build do.
async function directSourceImports(vitest: Vitest, file: string): Promise<string[]> {
  const url = `/${file}`;
  try {
    await vitest.server.transformRequest(url);
  } catch {
    // A module whose imports cannot be resolved is not part of the running app.
    return [];
  }
  const node = await vitest.server.moduleGraph.getModuleByUrl(url);
  return [...(node?.importedModules ?? [])]
    .map((imported) => imported.file)
    .filter(isSourceModule)
    .map(toRelative);
}

async function liveModules(vitest: Vitest): Promise<Set<string>> {
  const live = new Set<string>();
  const queue = ['src/main.tsx'];
  while (queue.length > 0) {
    const file = queue.pop() as string;
    if (live.has(file)) continue;
    live.add(file);
    queue.push(...(await directSourceImports(vitest, file)));
  }
  return live;
}

describe('test collection', () => {
  let collected: string[];
  let live: Set<string>;
  let liveTests: string[];

  beforeAll(async () => {
    collected = await withVitest(undefined, globTests);
    ({ live, liveTests } = await withVitest([ALL_SRC_TESTS], async (vitest) => {
      const liveSet = await liveModules(vitest);
      const candidates = await globTests(vitest);
      const matching: string[] = [];
      for (const file of candidates) {
        const imports = await directSourceImports(vitest, file);
        if (imports.some((imported) => liveSet.has(imported))) matching.push(file);
      }
      return { live: liveSet, liveTests: matching };
    }));
  }, 60_000);

  it('reaches the live route table from the entry point', () => {
    expect(live).toContain('src/App.jsx');
    expect(live).not.toContain('src/App.tsx');
  });

  it('collects exactly the tests that import a module the live app reaches', () => {
    expect(collected.filter((file) => file !== SELF)).toEqual(liveTests);
  });

  it('collects only files under src/', () => {
    expect(collected.filter((file) => !file.startsWith('src/'))).toEqual([]);
  });

  it('skips the legacy static js/ tests', () => {
    expect(collected.filter((file) => file.startsWith('js/'))).toEqual([]);
  });

  it('leaves no same-named twin beside a live module', () => {
    const twins = [...live]
      .filter((file) => /\.(js|jsx|ts|tsx)$/.test(file))
      .flatMap((file) => {
        const stem = file.replace(/\.(js|jsx|ts|tsx)$/, '');
        return [...SCRIPT_EXTENSIONS.map((ext) => `${stem}${ext}`), `${stem}/`];
      })
      .filter((candidate) => !live.has(candidate) && fs.existsSync(path.join(root, candidate)));
    expect(twins).toEqual([]);
  });
});

// The superseded Next.js projects and route tables were deleted once the live graph showed
// nothing in src/main.tsx's import chain reaches them; this stops them being re-added.
describe('removed parallel trees', () => {
  it.each(REMOVED_PATHS)('%s is gone', (removed) => {
    expect(fs.existsSync(path.join(root, removed))).toBe(false);
  });
});

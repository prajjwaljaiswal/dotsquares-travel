// @vitest-environment node
import path from 'node:path';
import { createVitest } from 'vitest/node';

const root = path.resolve(__dirname, '..');

// Asks Vitest itself which files `npm test` would collect, so the check follows the real
// include/exclude resolution in vite.config.ts rather than re-implementing the globs.
async function collectTestFiles(): Promise<string[]> {
  const vitest = await createVitest('test', { root, watch: false }, { server: { ws: false } });
  try {
    const specs = await vitest.globTestFiles();
    return specs.map(([, file]) => path.relative(root, file).split(path.sep).join('/')).sort();
  } finally {
    await vitest.close();
  }
}

describe('test collection', () => {
  let collected: string[];

  beforeAll(async () => {
    collected = await collectTestFiles();
  }, 30_000);

  it('collects live tests under src/', () => {
    expect(collected).toContain('src/App.test.jsx');
    expect(collected).toContain('src/testCollection.test.ts');
  });

  it('collects only files under src/', () => {
    expect(collected.filter((file) => !file.startsWith('src/'))).toEqual([]);
  });

  it('skips the nested src/app/ tree', () => {
    expect(collected.filter((file) => file.startsWith('src/app/'))).toEqual([]);
  });

  it.each(['app/', 'components/', 'js/', 'lib/'])('skips the dead root %s tree', (tree) => {
    expect(collected.filter((file) => file.startsWith(tree))).toEqual([]);
  });
});

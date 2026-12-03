// Bundle the package's TypeScript sources (src/index.ts) to one CommonJS file with esbuild and load it, so
// the tests render every screen with react-dom/server exactly as a consumer's bundler would see them.
// Also: `node test/load-kit.mjs --write-medium` rewrites the medium desktop snapshot (only on the owner's word).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SRC = join(ROOT, 'src');
export const FIXTURE = join(ROOT, 'test', 'fixtures', 'claude-code-desktop-medium.json');
const req = createRequire(join(ROOT, 'package.json'));

export function loadKit(entry = join(SRC, 'index.ts')) {
  const esbuild = req('esbuild');
  const dir = mkdtempSync(join(ROOT, '.test-build-'));
  const out = join(dir, 'kit.cjs');
  try {
    esbuild.buildSync({ entryPoints: [entry], bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', outfile: out, external: ['react', 'react-dom'], logLevel: 'silent', nodePaths: [join(ROOT, 'node_modules')] });
    return createRequire(out)(out);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export const React = req('react');
export const { renderToStaticMarkup } = req('react-dom/server');

/** The medium cases frozen on 2026-11-14: the gallery's desktop, the Supertools clip's three, the raw clip's one. */
export function mediumCases(kit) {
  const X = kit.samples;
  return {
    gallery: { title: 'Spring Order Quote', emoji: '🍞', recents: X.RECENTS, messages: X.BUSY, working: true, turn: 90, panel: { tasks: [{ name: 'Pricing the rye loaves', time: '2m', running: true }], finished: 6, context: 62 }, toggleHot: 0.5 },
    collapsed: { title: 'Spring Order Quote', emoji: '🍞', recents: false, footer: 'Opus 5.5', panel: false, messages: X.BUSY, working: true, pinBottom: true, width: 680, height: 640, toggleHot: 1 },
    link: { title: 'Spring Order Quote', emoji: '🍞', recents: false, footer: 'Opus 5.5', panel: false, messages: [X.LINK_REPLY], pinBottom: true, width: 680, height: 540 },
    sidebar300: { title: 'Spring Order Quote', emoji: '🍞', recents: X.RECENTS, sideW: 300, panel: false, messages: X.BUSY.slice(0, 5), working: true, width: 1100, height: 860 },
    empty: { title: 'T', messages: [] },
  };
}

export function renderMedium(kit = loadKit()) {
  return Object.fromEntries(Object.entries(mediumCases(kit)).map(([k, p]) => [k, renderToStaticMarkup(React.createElement(kit.ClaudeCodeDesktop, p))]));
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--write-medium')) {
  writeFileSync(FIXTURE, JSON.stringify(renderMedium(), null, 1) + '\n');
  console.log(FIXTURE);
}

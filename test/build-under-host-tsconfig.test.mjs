// Installed as a git dependency, `prepare` runs the build inside the host's package store.
// On Vercel that store sits inside the host project, so a tsconfig.json is above the package.
// tsc given files on the command line then stops with TS5112, and the host's install fails.
// The build must use this package's own config and never look upward.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from './load-kit.mjs';

test('the build passes with a host tsconfig.json in a parent folder', () => {
  const host = mkdtempSync(join(tmpdir(), 'agent-screens-host-'));
  try {
    writeFileSync(join(host, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true } }));
    const pkg = join(host, '.pnpm-store', 'agent-screens');
    for (const f of ['package.json', 'src', ...(existsSync(join(ROOT, 'tsconfig.build.json')) ? ['tsconfig.build.json'] : [])]) {
      cpSync(join(ROOT, f), join(pkg, f), { recursive: true });
    }
    symlinkSync(realpathSync(join(ROOT, 'node_modules')), join(pkg, 'node_modules'), 'dir');
    const r = spawnSync('npm', ['run', 'build'], { cwd: pkg, encoding: 'utf8' });
    assert.equal(r.status, 0, `build failed:\n${r.stdout}\n${r.stderr}`);
    assert.ok(existsSync(join(pkg, 'dist', 'index.js')), 'dist/index.js was not written');
    assert.ok(existsSync(join(pkg, 'dist', 'index.d.ts')), 'dist/index.d.ts was not written');
  } finally {
    rmSync(host, { recursive: true, force: true });
  }
});

// The public package draws the screens and nothing private: no picture, no logo, no capture, no trademark name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, SRC } from './load-kit.mjs';

test('no source draws an image, names a capture, or carries a logo', () => {
  for (const f of readdirSync(SRC)) {
    const s = readFileSync(join(SRC, f), 'utf8');
    assert.doesNotMatch(s, /<img\b|\.jpe?g|\.png|\.webp/i, `${f} reaches for a picture`);
    assert.doesNotMatch(s, /logo|mascot/i.test(s) && !/No logo is drawn|is not drawn|no maker's logo/i.test(s) ? /logo|mascot/i : /$^/, `${f} draws a mark`);
  }
});

test('MIT, and a name that does not use the product trademark', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@supersuit/agent-screens');
  assert.equal(pkg.license, 'MIT');
  assert.doesNotMatch(pkg.name, /claude|anthropic/i);
  assert.match(readFileSync(join(ROOT, 'LICENSE'), 'utf8'), /MIT License/);
});

// These screens ship inside Supersuit's own pages, where reading text is never set light (the Continental Works
// brand check refuses a weight under 400; the info glyph in the mobile header tripped it on 2026-12-05).
test('no source sets a weight under 400', () => {
  for (const f of readdirSync(SRC)) {
    const s = readFileSync(join(SRC, f), 'utf8');
    assert.doesNotMatch(s, /(?:font-weight|fontWeight)["']?\s*:\s*["']?(?:100|200|300|lighter)\b/, `${f} sets a light weight`);
  }
});

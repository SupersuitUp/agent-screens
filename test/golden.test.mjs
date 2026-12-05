// The previous release's look, pinned: with only the props a caller used before 0.2.0, both chat screens draw exactly
// what release ecb9d41 drew (test/fixtures/golden-ecb9d41.json, generated once from that release by
// test/golden-cases.mjs). The one deliberate change is tested on its own below.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadKit, React, renderToStaticMarkup } from './load-kit.mjs';
import { goldenCases } from './golden-cases.mjs';

const kit = loadKit();
// The second deliberate change (2026-12-05): the mobile header's info glyph is set at 400, never light. The pinned
// fixture keeps ecb9d41's bytes; this one substitution is the whole of the difference.
const LIGHT_I = '<span style="font-size:18px;font-weight:300">i</span>';
const golden = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(ROOT, 'test', 'fixtures', 'golden-ecb9d41.json'), 'utf8')))
  .map(([k, v]) => [k, v.replaceAll(LIGHT_I, LIGHT_I.replace('300', '400'))]));

test('default props draw exactly what release ecb9d41 drew, on the phone and the desktop, working or not', () => {
  const cases = goldenCases(kit);
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(golden).sort());
  for (const [k, [screen, props]] of Object.entries(cases)) {
    assert.equal(renderToStaticMarkup(React.createElement(kit[screen], props)), golden[k], k);
  }
});

test('the deliberate change: a working phone with text in the box shows send (the message waits for the turn), not stop', () => {
  const draw = (p) => renderToStaticMarkup(React.createElement(kit.ClaudeCodeMobile, { title: 'T', messages: [], ...p }));
  assert.doesNotMatch(draw({ working: true, composer: { text: 'next' } }), /data-part="stop"/);
  assert.match(draw({ working: true }), /data-part="stop"/, 'an empty box while working still shows stop');
});

test('the second deliberate change: the mobile header info glyph is drawn at 400', () => {
  const html = renderToStaticMarkup(React.createElement(kit.ClaudeCodeMobile, { title: 'T', messages: [] }));
  assert.match(html, /font-size:18px;font-weight:400">i</);
  assert.doesNotMatch(html, /font-weight:300/);
});

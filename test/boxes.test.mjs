// The layout boxes of every screen, as the owner approved them on the proof page. A change that moves a box fails here
// until the proof page is re-rendered and approved again (scripts/boxes.mjs --write, only on the owner's word).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './load-kit.mjs';
import { boxesNow } from '../scripts/boxes.mjs';

test('every screen keeps the approved boxes', () => {
  const approved = JSON.parse(readFileSync(join(ROOT, 'test/fixtures/boxes.json'), 'utf8'));
  assert.deepEqual(boxesNow(), approved);
});

test('the medium desktop still renders the snapshot approved on 2026-11-14', async () => {
  const { renderMedium } = await import('./load-kit.mjs');
  assert.deepEqual(renderMedium(), JSON.parse(readFileSync(join(ROOT, 'test/fixtures/claude-code-desktop-medium.json'), 'utf8')));
});

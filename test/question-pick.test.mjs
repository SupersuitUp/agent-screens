import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadKit, React, renderToStaticMarkup } from './load-kit.mjs';

const kit = loadKit();
const Q = { kind: 'question', question: 'Which title?', options: [{ label: 'A', recommended: true }, { label: 'B' }] };

test('a question becomes tappable rows only when the host passes onPick', () => {
  const still = renderToStaticMarkup(React.createElement(kit.ClaudeCodeMobile, { title: 'T', messages: [Q] }));
  assert.doesNotMatch(still, /data-part="question-option"/);
  const live = renderToStaticMarkup(React.createElement(kit.ClaudeCodeMobile, { title: 'T', messages: [Q], onPick: () => {} }));
  assert.match(live, /<button[^>]*data-part="question-option"[^>]*data-index="0"/);
  assert.match(live, /<button[^>]*data-part="question-option"[^>]*data-index="1"/);
});

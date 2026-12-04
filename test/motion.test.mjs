// The chat's motion as named numbers (motion.ts), drawn by the screens only when a host passes progress, and the
// layout a host reads to ease the follow and find a row (layout.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadKit, React, renderToStaticMarkup } from './load-kit.mjs';

const kit = loadKit();
const mobile = (p) => renderToStaticMarkup(React.createElement(kit.ClaudeCodeMobile, { title: 'T', ...p }));
const MSGS = [{ kind: 'user', text: 'Price the rye' }, { kind: 'tool', text: 'Read the order' }, { kind: 'reply', text: 'Done: four loaves at the spring price.' }];

test('the measured values are named, each with where it came from', () => {
  assert.deepEqual([kit.MESSAGE_ENTER.opacityFrom, kit.MESSAGE_ENTER.rise, kit.MESSAGE_ENTER.ms, [...kit.MESSAGE_ENTER.easing]], [0, 10, 300, [0.22, 1, 0.36, 1]]);
  assert.deepEqual([kit.STEP_ENTER.rise, kit.STEP_ENTER.ms], [4, 300]);
  assert.deepEqual([kit.SCROLL_FOLLOW.ms, kit.SCROLL_FOLLOW.measured], [300, false], 'the follow is ours, not measured');
  assert.equal(kit.STREAM_TEXT.rise, 0, 'streamed text fades, it does not rise');
  assert.equal(kit.WORKING_SHIMMER.ms, 18000);
  assert.deepEqual([kit.STATUS_DOT_BLINK.ms, kit.STATUS_DOT_BLINK.low, kit.STATUS_DOT_BLINK.high], [1200, 0.317, 0.983]);
  assert.deepEqual([kit.ROW_EXPAND.ms, [...kit.ROW_EXPAND.easing]], [200, [0.32, 0.72, 0, 1]]);
  assert.deepEqual(kit.REDUCED_MOTION, { rise: 0, ms: 0 });
});

test('the curve runs 0 to 1 and never goes back', () => {
  let last = 0;
  for (let i = 0; i <= 100; i++) {
    const y = kit.cubicBezier(kit.MESSAGE_ENTER.easing, i / 100);
    assert.ok(y >= last - 1e-9, `falls at ${i}`);
    last = y;
  }
  assert.equal(kit.cubicBezier(kit.MESSAGE_ENTER.easing, 0), 0);
  assert.equal(kit.cubicBezier(kit.MESSAGE_ENTER.easing, 1), 1);
  // ease-out at the half: well past half way
  assert.ok(kit.cubicBezier(kit.MESSAGE_ENTER.easing, 0.5) > 0.8);
});

test('enter style: hidden and 10 px low at the start, at rest at the end; a work row rises 4 px; reduced has no rise', () => {
  assert.deepEqual(kit.enterStyle('reply', 0), { opacity: 0, transform: 'translateY(10px)' });
  assert.deepEqual(kit.enterStyle('tool', 0), { opacity: 0, transform: 'translateY(4px)' });
  assert.deepEqual(kit.enterStyle('reply', 1), {});
  assert.deepEqual(kit.enterStyle('reply', undefined), {});
  const mid = kit.enterStyle('reply', 0.2);
  assert.ok(mid.opacity > 0 && mid.opacity < 1);
  assert.deepEqual(kit.enterStyle('reply', 0.2, true), {}, 'reduced: there at once');
  assert.deepEqual(kit.enterStyle('reply', 0, true), { opacity: 0 });
});

test('without motion props the phone draws exactly what it drew before', () => {
  const before = mobile({ messages: MSGS });
  assert.equal(mobile({ messages: MSGS, enter: [undefined, 1, 1] }), before);
  assert.doesNotMatch(before, /data-kind="[a-z]+" style="[^"]*(opacity|translateY)/);
});

test('an entering message is drawn with the fade-up; a work row with the step-in', () => {
  const html = mobile({ messages: MSGS, enter: [1, 0.1, 0] });
  assert.match(html, /data-kind="tool" style="margin-bottom:22px;opacity:0\.\d+;transform:translateY\([0-3]\.\d+px\)/);
  assert.match(html, /data-kind="reply" style="margin-bottom:22px;opacity:0;transform:translateY\(10px\)"/);
});

test('the scroll offset moves the column, fractions kept', () => {
  assert.match(mobile({ messages: MSGS, scroll: 12.5 }), /bottom:-6\.5px/);
});

test('a streaming reply fades its newest chunk in', () => {
  const html = mobile({ messages: MSGS, stream: [undefined, undefined, { fresh: 6, p: 0 }] });
  assert.match(html, /data-part="stream-fresh" style="opacity:0">price\.<\/span>/);
  assert.doesNotMatch(mobile({ messages: MSGS, stream: [undefined, undefined, { fresh: 6, p: 1 }] }), /stream-fresh/);
  assert.deepEqual(kit.sliceInline([{ b: 'Done' }, ': four'], 2), [{ b: 'ne' }, ': four']);
});

test('the layout: heights grow by whole lines with the text, a board lists a row per option and Other', () => {
  const m = kit.PHONE_CHAT.metrics;
  assert.equal(m.width, 404);
  const one = kit.messageHeight({ kind: 'reply', text: 'Short.' }, m);
  const long = kit.messageHeight({ kind: 'reply', text: 'word '.repeat(80) }, m);
  assert.equal(one, m.line);
  assert.ok(long > 4 * m.line && (long / m.line) % 1 === 0);
  const q = { kind: 'question', header: 'Cover', question: 'Which cover?', options: [{ label: 'A', recommended: true }, { label: 'B', description: 'The other one' }] };
  const rows = kit.questionRows(q, m);
  assert.equal(rows.length, 3);
  assert.ok(rows[2].other && rows[1].top > rows[0].top && rows[1].height > rows[0].height);
  const lay = kit.chatLayout([MSGS[0], q], m);
  assert.equal(lay.tops[1], lay.heights[0] + m.gap);
  assert.equal(lay.total, lay.heights[0] + lay.heights[1] + 2 * m.gap);
  // the send button sits inside the composer at the bottom right
  assert.ok(kit.PHONE_SEND.x > 360 && kit.PHONE_SEND.y > 860);
});

test('a host can name what a finger taps: board rows and the send button carry data-tap only when asked', () => {
  const q = { kind: 'question', question: 'Which?', options: [{ label: 'A' }, { label: 'B' }] };
  assert.doesNotMatch(mobile({ messages: [q] }), /data-tap/);
  const html = mobile({ messages: [q], taps: ['t1.s4.q0'], sendTap: 'send' });
  assert.match(html, /data-part="option" data-tap="t1\.s4\.q0:0"/);
  assert.match(html, /data-part="other" data-tap="t1\.s4\.q0:2"/);
  assert.match(html, /data-tap="send"/);
  // text typed while a turn runs is queued with send, never stop
  assert.match(mobile({ messages: [], working: true, composer: { text: 'next' }, sendTap: 'send' }), /data-tap="send"/);
  assert.match(renderToStaticMarkup(React.createElement(kit.ClaudeCodeDesktop, { title: 'T', messages: [], sendTap: 'send' })), /data-part="composer" data-tap="send"/);
});

test('a row opening up inside the list grows its height and gap from 0 over the follow\'s 300 ms, and the layout counts what has grown', () => {
  assert.deepEqual([kit.ROW_OPEN.ms, [...kit.ROW_OPEN.easing], kit.ROW_OPEN.measured], [300, [0.22, 1, 0.36, 1], false]);
  assert.equal(kit.growOf(27, 22, 1), undefined);
  assert.equal(kit.growOf(27, 22, 0.3, true), undefined, 'reduced: full size at once');
  assert.deepEqual(kit.growOf(27, 22, 0), { height: 0, gap: 0 });
  const half = kit.growOf(27, 22, 0.5);
  assert.ok(half.height > 0 && half.height < 27 && half.gap > 0 && half.gap < 22);
  const m = kit.PHONE_CHAT.metrics;
  const html = mobile({ messages: MSGS, grow: [undefined, { h: 27, p: 0.5 }, undefined] });
  assert.match(html, new RegExp(`data-kind="tool" style="margin-bottom:${half.gap}px;max-height:${half.height}px;overflow:hidden;`));
  // the growing edge fades over one line, so a half-cut line of text never shows
  assert.match(html, /data-kind="tool" style="[^"]*mask-image:linear-gradient\(to bottom, #000 calc\(100% - \d+(\.\d+)?px\), transparent\)/);
  assert.doesNotMatch(mobile({ messages: MSGS }), /mask-image/);
  const lay = kit.chatLayout(MSGS, m, [undefined, { h: m.line, p: 0.5 }, undefined]);
  const full = kit.chatLayout(MSGS, m);
  assert.ok(Math.abs(full.total - lay.total - (m.line - kit.growOf(m.line, m.gap, 0.5).height) - (m.gap - kit.growOf(m.line, m.gap, 0.5).gap)) < 1e-9);
});

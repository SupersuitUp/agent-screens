// The layout boxes of every screen: for each element with a data-part, the geometry its inline style sets. These
// screens lay themselves out with numbers, so the boxes are read from the markup, with no browser.
//   node scripts/boxes.mjs           prints them
//   node scripts/boxes.mjs --write   rewrites test/fixtures/boxes.json (only on the owner's word, after the proof page)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, loadKit, React, renderToStaticMarkup } from '../test/load-kit.mjs';

const GEO = /^(width|height|left|top|right|bottom|padding[a-z-]*|margin[a-z-]*|gap|font-size|line-height|border-radius)$/;

export function boxesOf(html) {
  return [...html.matchAll(/<\w+[^>]*\bdata-part="([^"]+)"[^>]*>/g)].map((m) => {
    const style = /style="([^"]*)"/.exec(m[0])?.[1] ?? '';
    const geo = Object.fromEntries(style.split(';').map((d) => d.split(':').map((s) => s?.trim())).filter(([k]) => k && GEO.test(k)));
    return { part: m[1], ...geo };
  });
}

// A question with two options, one recommended: the rows are boxes too, drawn as divs and, with onPick, as buttons.
const QUESTION = { kind: 'question', header: 'Sourdough', question: 'Which sourdough goes on the Corbett shelves?', options: [{ label: 'Country sourdough', description: 'What they had last year.', recommended: true }, { label: 'Seeded sourdough', description: 'New to them, and it keeps a day longer.' }] };

export function cases(kit) {
  const S = kit.samples;
  return {
    'desktop-small': [kit.ClaudeCodeDesktop, { title: 'Spring Order Quote', messages: S.BUSY, size: 'small', working: true }],
    'desktop-medium': [kit.ClaudeCodeDesktop, { title: 'Spring Order Quote', recents: S.RECENTS, messages: S.BUSY, working: true }],
    'desktop-large': [kit.ClaudeCodeDesktop, { title: 'Spring Order Quote', messages: S.BUSY, size: 'large' }],
    'mobile-session': [kit.ClaudeCodeMobile, { view: 'session', title: 'Spring Order Quote', messages: S.BUSY, working: true }],
    'mobile-new': [kit.ClaudeCodeMobile, { view: 'new' }],
    'mobile-home': [kit.ClaudeCodeMobile, { view: 'home' }],
    'mobile-drawer': [kit.ClaudeCodeMobile, { view: 'drawer' }],
    'mobile-question': [kit.ClaudeCodeMobile, { view: 'session', title: 'Spring Order Quote', messages: [QUESTION] }],
    'mobile-question-pick': [kit.ClaudeCodeMobile, { view: 'session', title: 'Spring Order Quote', messages: [QUESTION], onPick: () => {} }],
  };
}

export function boxesNow(kit = loadKit()) {
  return Object.fromEntries(Object.entries(cases(kit)).map(([k, [C, p]]) => [k, boxesOf(renderToStaticMarkup(React.createElement(C, p)))]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const b = boxesNow();
  if (process.argv.includes('--write')) writeFileSync(join(ROOT, 'test/fixtures/boxes.json'), JSON.stringify(b, null, 1) + '\n');
  else console.log(JSON.stringify(b, null, 1));
}

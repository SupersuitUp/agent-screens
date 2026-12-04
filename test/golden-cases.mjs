// The default cases the golden test pins (test/fixtures/golden-ecb9d41.json): each screen with only the props a
// caller used before the motion props existed. Generated once from release ecb9d41 by
//   node test/golden-cases.mjs <checkout of ecb9d41> > test/fixtures/golden-ecb9d41.json
// and never rewritten from the current code: it is what the previous release drew.
export function goldenCases(kit) {
  const X = kit.samples;
  const out = {};
  for (const [set, messages] of [['busy', X.BUSY], ['mobile', X.MOBILE], ['mobileBusy', X.MOBILE_BUSY], ['empty', []]]) {
    for (const working of [false, true]) {
      // composer empty, and text while NOT working; text while working is the deliberate change (CHANGELOG 0.2.0)
      for (const text of working ? [undefined] : [undefined, 'Price the rye']) {
        const key = `${set}|${working ? 'working' : 'idle'}|${text ? 'text' : 'empty'}`;
        const composer = text ? { text } : undefined;
        out[`mobile|${key}`] = ['ClaudeCodeMobile', { title: 'Spring order quote', messages, working, ...(composer ? { composer } : {}) }];
        out[`desktop|${key}`] = ['ClaudeCodeDesktop', { title: 'Spring Order Quote', recents: X.RECENTS, messages, working, ...(composer ? { composer } : {}) }];
      }
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { join } = await import('node:path');
  const root = process.argv[2];
  const { loadKit, React, renderToStaticMarkup } = await import(join(root, 'test', 'load-kit.mjs'));
  const kit = loadKit(join(root, 'src', 'index.ts'));
  const html = {};
  for (const [k, [screen, props]] of Object.entries(goldenCases(kit))) html[k] = renderToStaticMarkup(React.createElement(kit[screen], props));
  process.stdout.write(JSON.stringify(html, null, 1) + '\n');
}

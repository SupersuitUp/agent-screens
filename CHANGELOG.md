# Changelog

## Unreleased

- The phone header's info glyph is set at 400 instead of 300; no source may set a weight under 400 (`test/clean.test.mjs`).

## 0.1.1 (2026-12-05)

The first release on npm (0.1.0 was only ever shared as a tarball and a git pin). Install with `npm install @supersuit/agent-screens`.

- Motion: the chat's measured motion as named numbers (`motion.ts`) and the props a host passes to move a chat (`enter`, `stream`, `grow`, `scroll`, `reduced`); left out, both screens draw what 0.1.0 drew, pinned by `test/golden.test.mjs` against markup generated from ecb9d41.
- Layout (`layout.ts`): message heights, a board's rows and the column's layout, so a host can ease the follow and find a row.
- Tap ids: `taps` and `sendTap` put `data-tap` on board rows and the send button.
- **Deliberate fix:** on the phone, a working turn with text in the message box now shows send instead of stop, as the real app does (the text waits for the turn). An empty box while working still shows stop.
- A row opening up fades its growing edge over one line, so a half-cut line never shows.

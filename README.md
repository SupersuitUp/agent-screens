# @supersuit/agent-screens

The Claude Code desktop app and the Claude app on iPhone, drawn as React components. Each screen is built from shapes and text, with sizes and colours read off dated captures of the real app. Use it to show an agent session in a video, a demo, a simulation or a docs page, with your own words in it.

No logo is drawn, and no capture is included. The reference captures stay private. `src/references.json` says when each screen was last compared with its captures.

## Install

```bash
npm install @supersuit/agent-screens react react-dom
```

React 19 or later is a peer dependency. The screens use inline styles only, so no CSS file is needed.

## Example

```tsx
import { ClaudeCodeDesktop, ClaudeCodeMobile, samples } from '@supersuit/agent-screens';

export const Desktop = () => <ClaudeCodeDesktop title="Spring Order Quote" recents={samples.RECENTS} messages={samples.BUSY} working />;
export const Phone = () => <ClaudeCodeMobile view="session" title="Spring Order Quote" messages={samples.MOBILE} />;
```

A message list is plain data (`Msg[]`): `user`, `reply`, `tool`, `note`, `status`, `card`, `question` and `agents`. A `question` draws the AskUserQuestion board. Pass `onPick` to `ClaudeCodeDesktop`, `ClaudeCodeMobile` or `ChatColumn`, and each option of a question becomes a `<button data-part="question-option" data-index="i">` that calls `onPick(i)`. Without `onPick`, the board is a still picture.

With `onPick`, the option rows are `<button data-part="question-option" data-index="i">` instead of `<div data-part="option">`; the Other row stays a `div`.

## Exports

- Screens: `ClaudeCodeDesktop` (sizes `small`, `medium`, `large`), `ClaudeCodeMobile` and `ClaudeCodeMobileScreen` (views `session`, `new`, `home`, `drawer`), `ClaudeChatMobile` and `ClaudeChatMobileScreen`.
- Desktop parts: `ModeToggle`, `CollapsedToggle`, `codeTogglePoint`, `COLLAPSED_CONTROLS`, `DESKTOP_SIZES`.
- The chat column: `ChatColumn`, `revealMessages`, `Spinner`, `msgLength`, `cutInline`, `withHotLinks`, `InfoMark`, `Runs`, `ToolGlyph`, and the types `Msg`, `QuestionOption`, `Inline`.
- Hardware: `IPhoneFrame`, `LaptopFrame`, `PHONE`, `CLAUDE_PHONE`.
- Tokens: `CLAUDE_CODE`, `IOS`.
- `samples`: made-up content (a bakery owner named Nate) for galleries and tests.
- Types: `ClaudeCodeDesktopProps`, `DesktopTask`, `DesktopOutput`, `DesktopSize`, `SessionGroup`, `ClaudeCodeMobileProps`.
- `@supersuit/agent-screens/references.json`: the review date of each screen.

## How a change is approved

The layout of every screen is frozen in `test/fixtures/boxes.json`, and the medium desktop in `test/fixtures/claude-code-desktop-medium.json`. A change that moves a box fails `npm test`.

1. Render the changed screens on the proof page, beside the private reference captures.
2. Get the owner's approval of the proof page.
3. Run `node scripts/boxes.mjs --write` to record the approved boxes, and commit the fixture with the change.

`node scripts/boxes.mjs` with no flag prints the current boxes.

## Develop

```bash
npm install
npm test
npm run build
```

## License

MIT. Copyright (c) 2026 Continental Works. Claude and Claude Code are names of their maker's products; this package is not made or endorsed by that maker.

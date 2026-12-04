/*
 * @supersuit/agent-screens: the Claude Code desktop and iPhone screens as React components, drawn as shapes and
 * text from dated reference captures of the real app. No logo is drawn, and no capture is included.
 */
export * from './tokens';
export * from './chat';
export * from './devices';
export * from './motion';
export * from './layout';
export * as samples from './samples';
export { ClaudeCodeDesktop, ModeToggle, CollapsedToggle, codeTogglePoint, COLLAPSED_CONTROLS, DESKTOP_SIZES } from './ClaudeCodeDesktop';
export type { ClaudeCodeDesktopProps, DesktopTask, DesktopOutput, DesktopSize, SessionGroup } from './ClaudeCodeDesktop';
export { ClaudeCodeMobile, ClaudeCodeMobileScreen, ClaudeChatMobile, ClaudeChatMobileScreen, CLAUDE_PHONE } from './ClaudeCodeMobile';
export type { ClaudeCodeMobileProps } from './ClaudeCodeMobile';

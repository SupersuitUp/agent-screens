import React from 'react';
import { ChatColumn, revealMessages, Spinner, type ChatMotion, type Msg } from './chat';
import { CLAUDE_CODE as C } from './tokens';

/*
 * The Claude desktop app with CODE selected, dark. Reference: a capture of the real app, 2026-11-14, kept
 * privately (sizes read off the 2x original, so 1389x1078 CSS px):
 *
 * - top left: the window's three buttons (grey, as the reference shows), the sidebar toggle, back and
 *   forward, then the CHAT | CODE toggle (a speech bubble and </>), with Code lit. Supersuit's work
 *   happens on the Code side; Chat does not know your work (2026-11-14), so every Claude Code
 *   screen draws Code selected, and `toggleHot` rings it for a video's callout.
 * - the sidebar: New, Search, More; sessions grouped under their repository (a monitor icon and a
 *   chevron); a selected row with "…"; amber and grey dots; the person and their plan with settings.
 * - the centre: the session's name in the top bar with a chevron; prose; folded work rows; the message
 *   box ("⏎ to send, ⌘⏎ to queue for later", stop while working, a microphone); the model line.
 * - the right panel: Environment (Remote Control, the repository, the branch), Context with its bar,
 *   Background tasks with their times, and how many have finished.
 * With the sidebar closed (`recents={false}`) the window's row stays at the top left, toggle and all,
 * so a narrow crop still shows which side of the app it is.
 * The product's name is text. No logo is drawn.
 */

export type DesktopTask = { name: string; time?: string; running?: boolean };
export type DesktopOutput = { name: string; kind?: 'doc' | 'image' };
/** The window's size: "medium" is the reference's 1389-wide window (approved 2026-11-14 and frozen by a
 * snapshot test), "small" a narrow window (captured the same day), "large" a full
 * 16-inch screen (extrapolated: the same chrome, the chat column widening to the web layout's cap). */
export type DesktopSize = 'small' | 'medium' | 'large';
export const DESKTOP_SIZES: Record<DesktopSize, { w: number; h: number }> = { small: { w: 823, h: 620 }, medium: { w: 1389, h: 1078 }, large: { w: 1728, h: 1117 } };
/** A sidebar row. `state` draws a spinner while the session runs and a check once it is done; `staged` draws the
 * row with a dashed edge, the life player's mark for work shown to tell the day rather than drawn from a run.
 * `depth: 1` draws the row indented under the row above it, with a thin guide line: a helper that ran inside that
 * session, never a session of its own. */
export type SessionRow = { title: string; emoji?: string; dot?: 'amber' | 'grey'; state?: 'running' | 'done'; staged?: boolean; depth?: number };
export type SessionGroup = { repo: string; sessions: SessionRow[] };
export type ClaudeCodeDesktopProps = {
  title: string;
  /** the session's emoji, shown before its name */
  emoji?: string;
  messages: Msg[];
  /** 0..1 of the conversation streamed in (1 = all of it) */
  progress?: number;
  /** the sidebar: groups of sessions, or plain names (one group); false hides the sidebar */
  recents?: string[] | SessionGroup[] | false;
  /** the selected session, counting every row in order */
  active?: number;
  /** the right panel; false hides it */
  panel?: { environment?: string; repo?: string; branch?: string; context?: number; tasks?: DesktopTask[]; finished?: number; outputs?: DesktopOutput[] } | false;
  /** the window's size; medium is the default and the approved look */
  size?: DesktopSize;
  composer?: { text?: string; placeholder?: string };
  /** a turn is running: the box shows stop, and the floating "…" sits over the chat */
  working?: boolean;
  /** the line under the message box; "" hides it */
  footer?: string;
  /** which side of the app is open; Supersuit's work is always "code" */
  mode?: 'code' | 'chat';
  /** 0..1, a ring on the Code button of the toggle */
  toggleHot?: number;
  user?: string;
  plan?: string;
  /** chat column scrolled up by this many px */
  scroll?: number;
  /** pin the chat to its bottom, as the app does while work streams in */
  pinBottom?: boolean;
  width?: number;
  height?: number;
  /** the sidebar's width (the app lets you drag it; the reference is 458) */
  sideW?: number;
  scale?: number;
  /** degrees, to spin live marks */
  turn?: number;
  /** kept for older callers: the window buttons always draw */
  chrome?: boolean;
  /** with it, each option of a `question` message is a button that calls it with the option's index */
  onPick?: (index: number) => void;
  /** a host's id for the message box: it then carries `data-tap` (a pointer clicking into it to send) */
  sendTap?: string;
} & ChatMotion;

const Icon = ({ d, size = 16, color = C.ink, w = 1.3 }: { d: string; size?: number; color?: string; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ flex: 'none' }}><path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const ICON = {
  plus: 'M8 3v10M3 8h10',
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10ZM10.7 10.7 14 14',
  more: 'M3 8h.01M8 8h.01M13 8h.01',
  panel: 'M2.5 3.5h11v9h-11zM6 3.5v9',
  back: 'M10 3.5 5.5 8l4.5 4.5',
  fwd: 'M6 3.5 10.5 8 6 12.5',
  chat: 'M3 3.5h10v7H7l-3 2.5v-2.5H3z',
  code: 'M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13',
  share: 'M8 10V2.5M5 5l3-3 3 3M3.5 8.5v5h9v-5',
  list: 'M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01',
  term: 'M2.5 4.5 5.5 8l-3 3.5M7.5 12h6',
  diff: 'M3 2.5h10v11H3zM8 5v4M6 7h4M6 11h4',
  globe: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12',
  folder: 'M2 4.5h4.5l1.5 1.5H14v7H2z',
  monitor: 'M2 3h12v8H2zM6 14h4',
  repo: 'M4 2.5h8v11H4zM4 11h8',
  branch: 'M5 3v10M5 9c0-3 6-2 6-5M11 4a1 1 0 1 0 0-.01M5 13a1 1 0 1 0 0-.01',
  task: 'M3 3h10v10H3zM5.5 6.5 7 8l-1.5 1.5M8.5 10h2',
  done: 'M8 2 14 8 8 14 2 8Z',
  chev: 'M4.5 6.5 8 10l3.5-3.5',
  chevR: 'M6 4l4 4-4 4',
  gear: 'M8 10.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1',
  mic: 'M8 1.8a2 2 0 0 1 2 2v4a2 2 0 0 1-4 0v-4a2 2 0 0 1 2-2ZM4 7.5a4 4 0 0 0 8 0M8 11.5v2.7',
  doc: 'M4 2.5h5.5L12 5v8.5H4zM9.5 2.5V5H12M6 12.5c1-2.5 3-2.5 4.5-4',
  image: 'M3 3h10v10H3zM3 11l3-3 2.5 2.5L10.5 9 13 11.5M10 6.5h.01',
  pane: 'M2.5 3h11v10h-11zM5.5 3v10M3.5 5.5h1',
  shareIcon: 'M8 10V2.5M5 5l3-3 3 3M3.5 8.5v5h9v-5',
};

function groupsOf(recents: string[] | SessionGroup[]): SessionGroup[] {
  if (recents.length === 0) return [];
  if (typeof recents[0] === 'string') return [{ repo: 'nate-workspace', sessions: (recents as string[]).map((t) => ({ title: t })) }];
  return recents as SessionGroup[];
}

/** The Chat | Code toggle: two icon buttons in a dark pill, the open side lit. */
export function ModeToggle({ mode = 'code', hot = 0, size = 1 }: { mode?: 'code' | 'chat'; hot?: number; size?: number }) {
  const btn = (on: boolean, d: string, side: 'chat' | 'code') => (
    <span data-part={`toggle-${side}`} data-on={on ? 'true' : 'false'} style={{ width: 37 * size, height: 28 * size, borderRadius: 7 * size, background: on ? C.toggleOn : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: on && hot > 0 ? `0 0 0 ${3 * hot}px rgba(240,182,67,${0.95 * hot}), 0 0 ${18 * hot}px rgba(240,182,67,${0.7 * hot})` : 'none' }}>
      <Icon d={d} size={16 * size} color={on ? C.ink : C.mute} />
    </span>
  );
  return (
    <span data-part="mode-toggle" style={{ display: 'flex', padding: 1 * size, borderRadius: 8 * size, background: C.toggle }}>
      {btn(mode === 'chat', ICON.chat, 'chat')}
      {btn(mode === 'code', ICON.code, 'code')}
    </span>
  );
}

/** The window's own row at the top left: its buttons, the sidebar toggle, back and forward, Chat | Code. */
function WindowControls({ width, mode, hot }: { width: number; mode: 'code' | 'chat'; hot: number }) {
  return (
    <div data-part="window-controls" style={{ width, height: C.desk.topH, display: 'flex', alignItems: 'center', padding: '0 9px 0 19px', boxSizing: 'border-box', flex: 'none' }}>
      <span style={{ display: 'flex', gap: 10 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 7, background: C.traffic }} />)}</span>
      <span style={{ marginLeft: 26, display: 'flex', gap: 14, alignItems: 'center' }}><Icon d={ICON.panel} size={17} color={C.mute} /><Icon d={ICON.back} size={15} color={C.mute} /><Icon d={ICON.fwd} size={15} color={C.faint} /></span>
      <span style={{ marginLeft: 'auto' }}><ModeToggle mode={mode} hot={hot} /></span>
    </div>
  );
}

/** With the sidebar closed, the window's row stays at the top left, this wide. */
export const COLLAPSED_CONTROLS = 262;

/** A sidebar row's state: the app's running spinner, or a check once the session is done. */
const RowState = ({ state, turn }: { state: 'running' | 'done'; turn: number }) =>
  state === 'running'
    ? <span data-part="session-spinner" style={{ display: 'flex', marginRight: 2 }}><Spinner size={13} color={C.blue} turn={turn} /></span>
    : <svg data-part="session-done" width={14} height={14} viewBox="0 0 16 16" style={{ flex: 'none', marginRight: 2 }}><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke={C.green} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function ClaudeCodeDesktop(props: ClaudeCodeDesktopProps) {
  if (props.size === 'small') return <SmallDesktop {...props} />;
  const big = props.size === 'large';
  const { title, emoji, messages, progress = 1, recents = [], active = 0, panel = {}, composer = {}, working = false, footer = 'Opus 5.5', mode = 'code', toggleHot = 0, user = 'Nate', plan = 'Max', scroll = 0, pinBottom = false, width = big ? DESKTOP_SIZES.large.w : C.desk.w, height = big ? DESKTOP_SIZES.large.h : C.desk.h, sideW: sideWide, scale = 1, turn = 0, onPick } = props;
  const D = C.desk;
  const sideW = recents === false ? 0 : sideWide ?? D.sideW;
  const panelW = panel === false ? 0 : D.panelW;
  const mainW = width - sideW - panelW;
  // a large window widens the chat column up to the web layout's cap (736, measured on claude.ai/code)
  const colW = big ? Math.min(LARGE_COL, mainW - 2 * 61) : Math.min(D.col, mainW - 48);
  const boxW = Math.min(D.composerW, mainW - 24);
  const shown = revealMessages(messages, progress);
  const groups = recents === false ? [] : groupsOf(recents);
  let row = -1;
  return (
    <div data-screen="claude-code-desktop" data-mode={mode} style={{ width: width * scale, height: height * scale, overflow: 'hidden', flex: 'none' }}>
      <div style={{ position: 'relative', width, height, transform: `scale(${scale})`, transformOrigin: '0 0', background: C.page, fontFamily: C.sans, color: C.ink, overflow: 'hidden' }}>
        {/* the sidebar */}
        {recents !== false && (
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: sideW, background: C.side, borderRight: `1px solid ${C.line}`, fontSize: D.side }}>
            <WindowControls width={sideW} mode={mode} hot={toggleHot} />
            {[['plus', 'New'], ['search', 'Search'], ['more', 'More']].map(([k, n]) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 13, height: 37, padding: '0 20px' }}><Icon d={ICON[k as keyof typeof ICON]} size={17} />{n}</div>
            ))}
            {groups.map((g) => (
              <div key={g.repo} style={{ marginTop: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 30, padding: '0 20px', fontSize: D.label, color: C.mute }}>{g.repo}<Icon d={ICON.monitor} size={15} color={C.mute} /><Icon d={ICON.chev} size={13} color={C.mute} /></div>
                {g.sessions.map((s, k) => {
                  row += 1;
                  const on = row === active;
                  const inner = (s.depth ?? 0) > 0;
                  // one thin guide line beside each run of helpers, from the first to the last
                  const firstHelper = inner && !((g.sessions[k - 1]?.depth ?? 0) > 0);
                  let helpers = 0;
                  if (firstHelper) while ((g.sessions[k + helpers]?.depth ?? 0) > 0) helpers += 1;
                  return (
                    <div key={s.title} {...(s.state ? { 'data-session-row': s.title, 'data-session-state': s.state, 'data-staged': s.staged ? 'true' : 'false', 'data-session-depth': String(inner ? 1 : 0) } : {})}
                      style={{ ...(inner ? { position: 'relative' as const } : {}), margin: inner ? '0 9px 0 33px' : '0 9px', height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6, padding: '0 11px', background: on ? C.rowOn : 'transparent', marginBottom: 3, whiteSpace: 'nowrap', ...(s.staged ? { border: `1px dashed ${C.mute}`, boxSizing: 'border-box', opacity: 0.9 } : {}) }}>
                      {firstHelper && <span data-part="session-guide" style={{ position: 'absolute', left: -10, top: 3, width: 1.5, height: helpers * 37 - 9, background: C.mute, opacity: 0.45, borderRadius: 1 }} />}
                      {s.emoji && <span style={{ fontSize: 14, opacity: 0.85 }}>{s.emoji}</span>}
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, color: s.state === 'done' && !on ? C.mute : undefined }}>{s.title}</span>
                      {s.state ? <RowState state={s.state} turn={turn} />
                        : on ? <span style={{ color: C.ink, letterSpacing: 1 }}>···</span> : s.dot && <span style={{ width: 7, height: 7, borderRadius: 4, background: s.dot === 'amber' ? C.amber : C.mute, marginRight: 6 }} />}
                    </div>
                  );
                })}
              </div>
            ))}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 51, borderTop: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px' }}>
              <span style={{ width: 22, height: 22, borderRadius: 11, background: C.green, color: '#fff', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{user[0]}</span>
              <span>{user} <span style={{ color: C.mute }}>· {plan}</span></span><Icon d={ICON.chev} size={13} color={C.mute} />
              <span style={{ marginLeft: 'auto' }}><Icon d={ICON.gear} size={18} color={C.mute} /></span>
            </div>
          </div>
        )}
        {/* the top bar */}
        <div style={{ position: 'absolute', left: sideW, right: 0, top: 0, height: D.topH, borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', padding: `0 18px 0 ${recents === false ? 0 : 22}px`, fontSize: D.side, background: C.page, zIndex: 2 }}>
          {recents === false && <WindowControls width={COLLAPSED_CONTROLS} mode={mode} hot={toggleHot} />}
          {emoji && <span style={{ fontSize: 14, marginRight: 7, opacity: 0.85 }}>{emoji}</span>}
          <span style={{ whiteSpace: 'nowrap', color: C.mute }}>{title}</span><span style={{ marginLeft: 12 }}><Icon d={ICON.chev} size={14} color={C.mute} /></span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 19, alignItems: 'center' }}>
            <span style={{ width: 30, height: 30, borderRadius: 7, background: C.btnOn, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon d={ICON.list} size={17} /></span>
            {mainW + panelW > 760 && <><Icon d={ICON.term} size={17} color={C.mute} /><Icon d={ICON.diff} size={17} color={C.mute} /><Icon d={ICON.globe} size={17} color={C.mute} /><Icon d={ICON.folder} size={17} color={C.mute} /></>}
            <Icon d={ICON.more} size={17} color={C.mute} />
            <span style={{ display: 'flex', gap: 7, alignItems: 'center', color: C.mute, paddingLeft: 14, borderLeft: `1px solid ${C.line}` }}><Icon d={ICON.share} size={17} color={C.mute} />Share</span>
          </span>
        </div>
        {/* the chat */}
        <div style={{ position: 'absolute', left: sideW, width: mainW, top: D.topH, bottom: working ? 150 : 100, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: (mainW - colW) / 2, width: colW, ...(pinBottom ? { bottom: 14 - scroll } : { top: 22 - scroll }) }}>
            <ChatColumn msgs={shown} body={D.body} line={D.line} turn={turn} onPick={onPick} enter={props.enter} stream={props.stream} reduced={props.reduced} taps={props.taps} grow={props.grow} />
          </div>
        </div>
        {working && (
          <div data-part="working" style={{ position: 'absolute', left: sideW + mainW / 2 - 19, bottom: 108, width: 38, height: 38, borderRadius: 19, background: '#2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 4, height: 4, borderRadius: 2, background: C.accent, opacity: 0.4 + 0.6 * Math.abs(Math.sin(turn / 60 + i)) }} />)}
          </div>
        )}
        {/* the message box and the model line */}
        <div data-part="composer" data-tap={props.sendTap} style={{ position: 'absolute', left: sideW + (mainW - boxW) / 2, width: boxW, bottom: 46, height: D.composerH, borderRadius: D.composerR, background: C.composer, border: `1px solid ${C.composerEdge}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 13, padding: '0 14px 0 16px', fontSize: D.side, color: composer.text ? C.ink : C.mute }}>
          <Icon d={ICON.plus} size={18} color={C.ink} />
          <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{composer.text || composer.placeholder || '⏎ to send, ⌘⏎ to queue for later'}</span>
          {working && <span data-part="stop" style={{ width: 13, height: 13, borderRadius: 2.5, background: C.ink }} />}
          <Icon d={ICON.mic} size={18} color={C.ink} />
        </div>
        {footer && (
          <div style={{ position: 'absolute', left: sideW, width: mainW, bottom: 12, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontSize: D.side, whiteSpace: 'nowrap' }}>
            <span>{footer} <span style={{ color: C.mute }}>Medium</span></span>
            <span>Bypass permissions</span>
            {working && <Spinner size={14} turn={turn} />}
          </div>
        )}
        {/* the right panel */}
        {panel !== false && (
          <div style={{ position: 'absolute', right: 0, top: D.topH, bottom: 0, width: panelW, borderLeft: `1px solid ${C.line}`, background: C.panel, padding: '22px 18px 0 18px', boxSizing: 'border-box', fontSize: D.side }}>
            <div style={{ fontSize: D.label, marginBottom: 16 }}>Environment</div>
            {[[ICON.monitor, panel.environment ?? 'Remote Control', 'Learn more'], [ICON.repo, panel.repo ?? 'nate-hollis/nate-workspace', ''], [ICON.branch, panel.branch ?? 'main', '']].map(([d, n, extra]) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}><Icon d={d} size={17} color={C.mute} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n}</span>{extra && <span style={{ marginLeft: 'auto', color: C.mute, textDecoration: 'underline', fontSize: 15 }}>{extra}</span>}</div>
            ))}
            <div style={{ height: 1, background: C.line, margin: '12px 0 14px' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>Context<Icon d={ICON.chevR} size={12} color={C.mute} /><span style={{ marginLeft: 'auto', color: C.mute }}>{panel.context ?? 62}%</span><span style={{ width: 24, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${panel.context ?? 62}%`, background: C.amber }} /></span></div>
            <div style={{ height: 1, background: C.line, margin: '16px 0 18px' }} />
            <div style={{ fontSize: D.label, marginBottom: 14 }}>Background tasks</div>
            {(panel.tasks ?? []).map((tk, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}>
                <Icon d={ICON.task} size={17} color={C.mute} />
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tk.name}</span>
                {tk.time && <span style={{ color: C.mute }}>{tk.time}</span>}
                {tk.running && <span style={{ width: 11, height: 11, borderRadius: 2.5, background: C.ink, marginLeft: 6 }} />}
              </div>
            ))}
            {panel.finished != null && <div style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}><Icon d={ICON.done} size={17} color={C.mute} />{panel.finished} finished</div>}
            {panel.outputs && <Outputs items={panel.outputs} />}
          </div>
        )}
      </div>
    </div>
  );
}


const LARGE_COL = 736;

/** The panel's Outputs: the files a session made, a document or an image mark before each. */
function Outputs({ items, first = false }: { items: DesktopOutput[]; first?: boolean }) {
  return (
    <div data-part="outputs">
      {!first && <div style={{ height: 1, background: C.line, margin: '16px 0 18px' }} />}
      <div style={{ fontSize: C.desk.label, marginBottom: 14 }}>Outputs</div>
      {items.map((o) => (
        <div key={o.name} style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}><Icon d={o.kind === 'image' ? ICON.image : ICON.doc} size={17} color={C.mute} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.name}</span></div>
      ))}
    </div>
  );
}

/** The sidebar closed in a small window: Chat | Code folds into one rounded pill at the top left. */
export function CollapsedToggle({ hot = 0 }: { hot?: number }) {
  return (
    <span data-part="toggle-collapsed" data-on="true" style={{ width: 66, height: 26, borderRadius: 13, background: C.toggle, boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.06)${hot > 0 ? `, 0 0 0 ${3 * hot}px rgba(240,182,67,${0.95 * hot}), 0 0 ${18 * hot}px rgba(240,182,67,${0.7 * hot})` : ''}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      <svg width="20" height="16" viewBox="0 0 20 16"><path d="M2.5 2.5h15v9h-15zM7 14h6" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinejoin="round" /><path d="M10.5 10.5c0-1.6 1.2-2.6 2.6-2.6s2.6 1 2.6 2.6M13.1 6.6a1.3 1.3 0 1 0 0-.01" fill="none" stroke={C.mute} strokeWidth="1.2" /></svg>
    </span>
  );
}

/**
 * The SMALL window (a capture of the real app at about 823 pt wide, 2026-11-14, kept privately): the sidebar closed, its place taken by the collapsed Chat | Code pill, then the
 * sidebar toggle, back, forward and the session title; the view icons and a share icon at the right;
 * a narrower chat whose named links are underlined in blue; the message box idle ("Type / for
 * commands"); and the right panel still open, with Environment, Context (a blue bar under 75%) and
 * Outputs. The chat column, the box and the panel keep the medium window's sizes.
 */
function SmallDesktop({ title, emoji, messages, progress = 1, panel = {}, composer = {}, working = false, footer = 'Opus 5.5', toggleHot = 0, scroll = 0, pinBottom = false, width = DESKTOP_SIZES.small.w, height = DESKTOP_SIZES.small.h, scale = 1, turn = 0, mode = 'code', onPick, enter, stream, reduced, taps, sendTap, grow }: ClaudeCodeDesktopProps) {
  const D = C.desk;
  const panelW = panel === false ? 0 : D.panelW;
  const mainW = width - panelW;
  const colW = mainW - 2 * 58;
  const boxW = mainW - 70;
  const shown = revealMessages(messages, progress);
  const ctx = panel === false ? 0 : panel.context ?? 62;
  return (
    <div data-screen="claude-code-desktop" data-mode={mode} data-size="small" style={{ width: width * scale, height: height * scale, overflow: 'hidden', flex: 'none' }}>
      <div style={{ position: 'relative', width, height, transform: `scale(${scale})`, transformOrigin: '0 0', background: C.page, fontFamily: C.sans, color: C.ink, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: D.topH, borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: D.side, background: C.page, zIndex: 2 }}>
          <CollapsedToggle hot={toggleHot} />
          <span style={{ marginLeft: 22, display: 'flex', gap: 14, alignItems: 'center' }}><Icon d={ICON.panel} size={17} color={C.mute} /><Icon d={ICON.back} size={15} color={C.mute} /><Icon d={ICON.fwd} size={15} color={C.faint} /></span>
          <span style={{ marginLeft: 22, display: 'flex', alignItems: 'center', minWidth: 0 }}>
            {emoji && <span style={{ fontSize: 14, marginRight: 7, opacity: 0.85 }}>{emoji}</span>}
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span><span style={{ marginLeft: 12 }}><Icon d={ICON.chev} size={14} color={C.mute} /></span>
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 19, alignItems: 'center', flex: 'none' }}>
            <span style={{ width: 30, height: 30, borderRadius: 7, background: C.btnOn, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon d={ICON.list} size={17} /></span>
            <Icon d={ICON.term} size={17} color={C.mute} /><Icon d={ICON.diff} size={17} color={C.mute} /><Icon d={ICON.globe} size={17} color={C.mute} /><Icon d={ICON.folder} size={17} color={C.mute} /><Icon d={ICON.more} size={17} color={C.mute} />
            <span style={{ paddingLeft: 14, borderLeft: `1px solid ${C.line}`, display: 'flex' }}><Icon d={ICON.shareIcon} size={17} color={C.mute} /></span>
          </span>
        </div>
        <div style={{ position: 'absolute', left: 0, width: mainW, top: D.topH, bottom: working ? 150 : 100, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 58, width: colW, ...(pinBottom ? { bottom: 14 - scroll } : { top: 4 - scroll }) }}>
            <ChatColumn msgs={shown} body={D.body} line={D.line} turn={turn} linkTone="blue" onPick={onPick} enter={enter} stream={stream} reduced={reduced} taps={taps} grow={grow} />
          </div>
        </div>
        <div data-part="composer" data-tap={sendTap} style={{ position: 'absolute', left: (mainW - boxW) / 2, width: boxW, bottom: 46, height: D.composerH + 2, borderRadius: D.composerR + 4, background: C.composer, border: `1px solid ${C.composerEdge}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 13, padding: '0 14px 0 16px', fontSize: D.side, color: composer.text ? C.ink : C.mute }}>
          <Icon d={ICON.plus} size={18} color={C.ink} />
          <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{composer.text || composer.placeholder || (working ? '⏎ to send, ⌘⏎ to queue for later' : 'Type / for commands')}</span>
          {working && <span data-part="stop" style={{ width: 13, height: 13, borderRadius: 2.5, background: C.ink }} />}
          <Icon d={ICON.mic} size={18} color={C.ink} />
        </div>
        {footer && (
          <div style={{ position: 'absolute', left: 0, width: mainW, bottom: 12, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontSize: D.side, whiteSpace: 'nowrap' }}>
            <span>{footer} <span style={{ color: C.mute }}>Medium</span></span>
            <span>Bypass permissions</span>
            <Spinner size={14} color="#7AA5E6" turn={turn} />
          </div>
        )}
        {panel !== false && (
          <div style={{ position: 'absolute', right: 0, top: D.topH, bottom: 0, width: panelW, borderLeft: `1px solid ${C.line}`, background: C.panel, padding: '22px 18px 0 18px', boxSizing: 'border-box', fontSize: D.side, overflow: 'hidden' }}>
            <div style={{ fontSize: D.label, marginBottom: 16 }}>Environment</div>
            {[[ICON.monitor, panel.environment ?? 'Remote Control', 'Learn more'], [ICON.repo, panel.repo ?? 'nate-hollis/nate-workspace', ''], [ICON.branch, panel.branch ?? 'main', '']].map(([d, n, extra]) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}><Icon d={d} size={17} color={C.mute} /><span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n}</span>{extra && <span style={{ marginLeft: 'auto', color: '#7AA5E6', textDecoration: 'underline', fontSize: 15 }}>{extra}</span>}</div>
            ))}
            <div style={{ height: 1, background: C.line, margin: '12px 0 14px' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>Context<Icon d={ICON.chevR} size={12} color={C.mute} /><span style={{ marginLeft: 'auto', color: C.mute }}>{ctx}%</span><span style={{ width: 24, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}><span data-part="context-bar" style={{ display: 'block', height: '100%', width: `${ctx}%`, background: ctx >= 75 ? C.amber : '#3D7BEA' }} /></span></div>
            {panel.outputs && <Outputs items={panel.outputs} />}
            {(panel.tasks?.length || panel.finished != null) && (
              <>
                <div style={{ height: 1, background: C.line, margin: '16px 0 18px' }} />
                <div style={{ fontSize: D.label, marginBottom: 14 }}>Background tasks</div>
                {(panel.tasks ?? []).map((tk, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}><Icon d={ICON.task} size={17} color={C.mute} /><span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tk.name}</span>{tk.time && <span style={{ color: C.mute }}>{tk.time}</span>}</div>
                ))}
                {panel.finished != null && <div style={{ display: 'flex', alignItems: 'center', gap: 13, height: 35 }}><Icon d={ICON.done} size={17} color={C.mute} />{panel.finished} finished</div>}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Where the Code button sits, in the screen's own px (before `scale`), for a video's callout. Pass the
 * sidebar's width, or nothing with `collapsed` when the sidebar is closed.
 */
export function codeTogglePoint({ sideW = C.desk.sideW, collapsed = false, size }: { sideW?: number; collapsed?: boolean; size?: DesktopSize } = {}) {
  if (size === 'small') return { x: 16 + 33, y: C.desk.topH / 2 };
  const w = collapsed ? COLLAPSED_CONTROLS : sideW;
  return { x: w - 9 - 1 - 18.5, y: C.desk.topH / 2 };
}

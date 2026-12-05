import React from 'react';
import { ChatColumn, revealMessages, Spinner, type ChatMotion, type Msg } from './chat';
import { PHONE_CHAT } from './layout';
import { IPhoneFrame } from './devices';
import { CLAUDE_CODE as C } from './tokens';

/*
 * The Claude app on iPhone, on the CODE side (captures of the real app, 2026-11-14, 440x956 points, kept
 * privately). Views:
 *
 * - "home": Code's home. A menu button, "Code", history and filter; Devices as chips (a laptop with a
 *   green dot) and a "+"; Sessions, each with its status (a spinner or a ring), its emoji title and
 *   "repo · main" with a green device mark; search and "+ New session" at the foot.
 * - "drawer": the side drawer over the home: "Claude" in the serif with gift and search; Projects,
 *   CODE (lit), Artifacts, Scheduled; Recents with </> marks and spinners; View all; the person's
 *   initials and New session.
 * - "session": a session. A back button, a pill with the emoji, the name and the repository under it,
 *   a pill with a spinner, "…" and "i"; prose with underlined links and ⓘ; folded rows with a list
 *   icon; "Generating… · 2 running tasks"; the message box ("Reply to Claude or hold to talk", or
 *   "Queue for after this turn…" while a turn runs, with stop); the pull tab at the right edge.
 * - "new": a new session. "Ready when you are" in the serif, the device chip, and the message box with
 *   the model chip. The reference's pixel mascot is the maker's mark and is not drawn.
 */

export type MobileView = 'session' | 'new' | 'home' | 'drawer';
export type MobileSession = { title: string; emoji?: string; repo?: string; branch?: string; running?: boolean; dot?: boolean };
export type ClaudeCodeMobileProps = {
  view?: MobileView;
  title?: string;
  emoji?: string;
  repo?: string;
  messages?: Msg[];
  progress?: number;
  /** a turn is running: the header spins, the box queues and shows stop */
  working?: boolean;
  composer?: { text?: string; placeholder?: string };
  /** the model chip in the new-session box */
  model?: string;
  /** the device chips (home) or the one device (new session) */
  devices?: string[];
  sessions?: MobileSession[];
  /** 0..1, a ring on the drawer's Code row (or the home's "Code" title) for a video's callout */
  codeHot?: number;
  /** px the chat is scrolled up from its pinned bottom (a host easing the follow to a new message passes the distance
   *  still to go, which falls to 0; fractions are kept) */
  scroll?: number;
  scale?: number;
  time?: string;
  turn?: number;
  /** draw the iPhone around it */
  framed?: boolean;
  /** kept for older callers */
  footer?: string | false;
  /** with it, each option of a `question` message is a button that calls it with the option's index */
  onPick?: (index: number) => void;
  /** a host's id for the send button: it then carries `data-tap` (a finger pressing send) */
  sendTap?: string;
} & ChatMotion;

const P = C.phone, U = C.phoneUi, W = P.w, H = P.h;
const STATUS = 54;

const I = ({ d, s = 20, c = C.ink, w = 1.5 }: { d: string; s?: number; c?: string; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 16 16" style={{ flex: 'none' }}><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const D = {
  menu: 'M3 4.5h10M3 8h10M3 11.5h10',
  back: 'M10 3 5 8l5 5',
  clock: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 4.8V8l2.2 1.4',
  filter: 'M2.5 3h11L9.5 8.5v4l-3 1.5v-5.5z',
  plus: 'M8 3v10M3 8h10',
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10ZM10.7 10.7 14 14',
  laptop: 'M3.5 4h9v6.5h-9zM1.5 12.5h13',
  mic: 'M8 1.8a2 2 0 0 1 2 2v4a2 2 0 0 1-4 0v-4a2 2 0 0 1 2-2ZM4 7.5a4 4 0 0 0 8 0M8 11.5v2.7',
  up: 'M8 13V3.5M4 7.5 8 3.5l4 4',
  gift: 'M2.5 6h11v2.5h-11zM3.5 8.5h9V14h-9zM8 6v8M8 6C6 6 4.5 2.5 6.5 2.5S8 6 8 6s0-3.5 1.5-3.5S10 6 8 6',
  projects: 'M3 5.5h10v8H3zM4.5 3.5h7M4 5.5V4.5',
  code: 'M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13',
  artifacts: 'M5 2.5h6.5v9H5zM3 4.5v9h6.5',
  sched: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 4.8V8l2.2 1.4',
};

const Circle = ({ children, size = 44, bg = U.round, style, tap }: { children: React.ReactNode; size?: number; bg?: string; style?: React.CSSProperties; tap?: string }) => (
  <span data-tap={tap} style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)', ...style }}>{children}</span>
);
const DeviceMark = ({ s = 18, dot = true }: { s?: number; dot?: boolean }) => (
  <span style={{ position: 'relative', display: 'inline-flex' }}><I d={D.laptop} s={s} c={C.ink} />{dot && <span style={{ position: 'absolute', right: -1, top: -1, width: s * 0.32, height: s * 0.32, borderRadius: '50%', background: '#2BAE3A' }} />}</span>
);

/** The phone's message box: one line, a "+", a microphone and send (or stop while a turn runs). */
function PhoneComposer({ text, placeholder, working, tap }: { text?: string; placeholder: string; working?: boolean; tap?: string }) {
  return (
    <div data-part="composer" style={{ position: 'absolute', left: P.pad, right: P.pad, bottom: 34, height: P.composerH, borderRadius: P.composerR, background: U.field, border: `1px solid ${U.fieldEdge}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '0 6px', fontFamily: C.sans, zIndex: 6 }}>
      <Circle size={36}><I d={D.plus} s={17} c={C.ink} /></Circle>
      <span style={{ flex: 1, fontSize: P.body - 1, color: text ? C.ink : 'rgba(255,255,255,0.45)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text || placeholder}</span>
      <Circle size={36}><I d={D.mic} s={17} c={C.ink} /></Circle>
      {/* while a turn runs the box shows stop; once there is text to queue, send comes back (the message waits for the turn) */}
      {working && !text
        ? <Circle size={36}><span data-part="stop" style={{ width: 12, height: 12, borderRadius: 2.5, background: C.ink }} /></Circle>
        : <Circle size={36} bg={text ? U.send : U.sendIdle} tap={tap}><I d={D.up} s={17} c={text ? '#fff' : 'rgba(255,255,255,0.45)'} /></Circle>}
    </div>
  );
}

function SessionView({ title = 'Spring order quote', emoji, repo = 'nate-workspace', messages = [], progress = 1, working, composer = {}, scroll = 0, turn = 0, onPick, enter, stream, reduced, taps, sendTap, grow }: ClaudeCodeMobileProps) {
  const shown = revealMessages(messages, progress);
  // the chat's band and column come from layout.ts, which a host reads to find a row or ease the follow
  const K = PHONE_CHAT;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: K.top, bottom: P.h - K.bottom, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: K.left, right: K.right, bottom: K.rest - scroll }}>
          <ChatColumn msgs={shown} body={K.metrics.body} line={K.metrics.line} gap={K.metrics.gap} bubbleMax={`${Math.round(K.metrics.bubbleMax * 100)}%`} turn={turn} toolIcons onPick={onPick} enter={enter} stream={stream} reduced={reduced} taps={taps} grow={grow} />
        </div>
      </div>
      {/* the header floats over the chat, as glass pills */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: STATUS + 70, background: `linear-gradient(180deg, ${U.bg} 55%, rgba(21,21,21,0))`, zIndex: 3 }} />
      <div style={{ position: 'absolute', left: 20, right: 20, top: P.headY, height: P.headH, display: 'flex', gap: 14, zIndex: 4, fontFamily: C.sans }}>
        <Circle size={P.headH} bg="rgba(58,58,58,0.92)"><I d={D.back} s={18} /></Circle>
        <span data-part="title-pill" style={{ width: 172, borderRadius: P.headH / 2, background: 'rgba(40,40,40,0.92)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.15, padding: '0 12px' }}>
          <span style={{ fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 150 }}>{emoji && <span style={{ fontSize: 13, marginRight: 4 }}>{emoji}</span>}{title}</span>
          <span style={{ fontSize: 13, color: C.mute }}>{repo}</span>
        </span>
        <span style={{ marginLeft: 'auto', width: 150, borderRadius: P.headH / 2, background: 'rgba(40,40,40,0.92)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
          {working ? <Spinner size={22} color="#7AA5E6" turn={turn} /> : <span style={{ width: 22 }} />}
          <span style={{ display: 'flex', gap: 4 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 5, height: 5, borderRadius: 3, background: C.ink }} />)}</span>
          <span style={{ fontSize: 18, fontWeight: 400 }}>i</span>
        </span>
      </div>
      <PhoneComposer text={composer.text} placeholder={composer.placeholder ?? (working ? 'Queue for after this turn…' : 'Reply to Claude or hold to talk')} working={working} tap={sendTap} />
    </>
  );
}

function NewView({ devices = ['Nates-MacBook-Pro'], model = 'Opus 5.5', composer = {} }: ClaudeCodeMobileProps) {
  return (
    <>
      <div style={{ position: 'absolute', left: 20, top: P.headY, zIndex: 4 }}><Circle size={P.headH} bg="rgba(58,58,58,0.92)"><I d={D.back} s={18} /></Circle></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 344, textAlign: 'center', fontFamily: C.serif, fontSize: 31, color: '#d9d7cf' }}>Ready when you are</div>
      <div data-part="device-chip" style={{ position: 'absolute', left: 10, top: 488, height: 46, borderRadius: 23, padding: '0 14px 0 12px', background: U.pill, boxShadow: `inset 0 0 0 1px ${U.pillEdge}`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: C.sans, fontSize: 17, color: '#d9d7cf' }}><DeviceMark s={20} />{devices[0]}</div>
      <div data-part="composer" style={{ position: 'absolute', left: 10, right: 10, top: 548, height: 110, borderRadius: 26, background: '#323232', boxShadow: `inset 0 0 0 1px ${U.fieldEdge}`, fontFamily: C.sans }}>
        <div style={{ position: 'absolute', left: 13, top: 14, fontSize: 19, color: composer.text ? C.ink : 'rgba(255,255,255,0.45)' }}>{composer.text || composer.placeholder || 'Describe a task or ask a question…'}</div>
        <div style={{ position: 'absolute', left: 8, right: 8, bottom: 8, display: 'flex', alignItems: 'center', gap: 9 }}>
          <Circle size={36}><I d={D.plus} s={17} /></Circle>
          <span data-part="model-chip" style={{ height: 36, borderRadius: 18, background: '#434343', display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 15 }}>{model}&nbsp;<span style={{ color: C.mute }}>Medium</span></span>
          <span style={{ marginLeft: 'auto' }}><Circle size={36}><I d={D.mic} s={17} /></Circle></span>
          <Circle size={36} bg={composer.text ? U.send : U.sendIdle}><I d={D.up} s={17} c={composer.text ? '#fff' : 'rgba(255,255,255,0.45)'} /></Circle>
        </div>
      </div>
    </>
  );
}

function HomeView({ devices = ['Nates-MacBook-Pro', 'Hollis-Office-PC'], sessions = [], codeHot = 0, turn = 0 }: ClaudeCodeMobileProps) {
  return (
    <div style={{ position: 'absolute', inset: 0, fontFamily: C.sans }}>
      <div style={{ position: 'absolute', left: 20, right: 20, top: P.headY, height: 44, display: 'flex', alignItems: 'center' }}>
        <Circle size={44} bg="rgba(58,58,58,0.92)"><I d={D.menu} s={19} /></Circle>
        <span data-part="home-title" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', fontSize: P.title, fontWeight: 600, padding: '4px 12px', borderRadius: 10, boxShadow: codeHot > 0 ? `0 0 0 ${3 * codeHot}px rgba(240,182,67,${codeHot})` : 'none' }}>Code</span>
        <span style={{ marginLeft: 'auto', width: 108, height: 44, borderRadius: 22, background: 'rgba(58,58,58,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}><I d={D.clock} s={20} /><I d={D.filter} s={19} /></span>
      </div>
      <div style={{ position: 'absolute', left: 28, right: 28, top: 140, display: 'flex', fontSize: P.label, color: C.mute }}>Devices<span style={{ marginLeft: 'auto', color: C.ink }}><I d={D.plus} s={18} /></span></div>
      <div style={{ position: 'absolute', left: 28, top: 178, display: 'flex', gap: 10, whiteSpace: 'nowrap' }}>
        {devices.map((d) => <span key={d} style={{ height: 42, borderRadius: 21, padding: '0 14px', boxShadow: `inset 0 0 0 1px ${U.pillEdge}`, display: 'flex', alignItems: 'center', gap: 9, fontSize: 16 }}><DeviceMark s={18} />{d}</span>)}
      </div>
      <div style={{ position: 'absolute', left: 28, top: 250, fontSize: P.label, color: C.mute }}>Sessions</div>
      <div style={{ position: 'absolute', left: 28, right: 20, top: 290 }}>
        {sessions.map((s, i) => (
          <div key={s.title} style={{ display: 'flex', gap: 14, height: 71 }}>
            <span style={{ marginTop: 6 }}>{s.running ? <Spinner size={17} color={C.ink} turn={turn + i * 40} /> : <span style={{ display: 'inline-block', width: 11, height: 11, borderRadius: 6, border: `1.5px solid ${C.ink}`, margin: 3 }} />}</span>
            <span style={{ minWidth: 0 }}>
              <div style={{ fontSize: P.row, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.emoji && <span style={{ fontSize: 14, marginRight: 6 }}>{s.emoji}</span>}{s.title}</div>
              <div style={{ fontSize: P.sub, color: C.mute, display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>{s.repo ?? 'nate-workspace'} · {s.branch ?? 'main'}<I d={D.laptop} s={15} c="#2BAE3A" /></div>
            </span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 24, bottom: 34, display: 'flex', width: W - 48, alignItems: 'center' }}>
        <Circle size={42} bg="rgba(58,58,58,0.92)"><I d={D.search} s={18} /></Circle>
        <span style={{ marginLeft: 'auto', height: 42, borderRadius: 21, background: '#f4f3ef', color: '#141414', display: 'flex', alignItems: 'center', gap: 8, padding: '0 18px', fontSize: 16 }}><I d={D.plus} s={16} c="#141414" />New session</span>
      </div>
    </div>
  );
}

function DrawerView(props: ClaudeCodeMobileProps) {
  const { sessions = [], codeHot = 0, turn = 0 } = props;
  const items: [string, string][] = [[D.projects, 'Projects'], [D.code, 'Code'], [D.artifacts, 'Artifacts'], [D.sched, 'Scheduled']];
  return (
    <>
      <div style={{ position: 'absolute', left: 320, top: 0, width: W, height: H, opacity: 0.35 }}><HomeView {...props} codeHot={0} /></div>
      <div data-part="drawer" style={{ position: 'absolute', left: 0, top: 0, width: 320, height: H, background: U.drawer, fontFamily: C.sans }}>
        <div style={{ position: 'absolute', left: 16, right: 14, top: P.headY, height: 44, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontFamily: C.serif, fontSize: 26 }}>Claude</span>
          <span style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}><Circle size={44} bg="rgba(58,58,58,0.92)"><I d={D.gift} s={19} /></Circle><Circle size={44} bg="rgba(58,58,58,0.92)"><I d={D.search} s={18} /></Circle></span>
        </div>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 120 }}>
          {items.map(([d, n]) => {
            const on = n === 'Code';
            return (
              <div key={n} data-part={on ? 'drawer-code' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 48, padding: '0 12px', borderRadius: 12, marginBottom: 2, fontSize: P.row + 1, background: on ? U.rowOn : 'transparent', boxShadow: on && codeHot > 0 ? `0 0 0 ${3 * codeHot}px rgba(240,182,67,${codeHot}), 0 0 ${20 * codeHot}px rgba(240,182,67,${0.6 * codeHot})` : 'none' }}><I d={d} s={20} />{n}</div>
            );
          })}
          <div style={{ fontSize: P.label - 1, color: C.mute, margin: '22px 10px 12px' }}>Recents</div>
          {sessions.slice(0, 8).map((s, i) => (
            <div key={s.title} style={{ display: 'flex', alignItems: 'center', gap: 12, height: 50, padding: '0 10px', fontSize: P.row }}>
              <I d={D.code} s={18} c={C.mute} />
              <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.emoji && <span style={{ fontSize: 14, marginRight: 5 }}>{s.emoji}</span>}{s.title}</span>
              {s.running ? <Spinner size={16} color={C.ink} turn={turn + i * 50} /> : s.dot ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#3D7BEA' }} /> : null}
            </div>
          ))}
          <div style={{ fontSize: P.row - 1, margin: '10px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>View all <I d="M6 4l4 4-4 4" s={14} /></div>
        </div>
        <div style={{ position: 'absolute', left: 28, right: 20, bottom: 34, display: 'flex', alignItems: 'center' }}>
          <Circle size={46} bg="rgba(58,58,58,0.92)"><span style={{ fontSize: 15, fontWeight: 600 }}>MF</span></Circle>
          <span style={{ marginLeft: 'auto', height: 46, borderRadius: 23, background: '#f4f3ef', color: '#141414', display: 'flex', alignItems: 'center', gap: 8, padding: '0 20px', fontSize: 16 }}><I d={D.plus} s={16} c="#141414" />New session</span>
        </div>
      </div>
    </>
  );
}

export function ClaudeCodeMobileScreen(props: ClaudeCodeMobileProps) {
  const view = props.view ?? 'session';
  return (
    <div data-screen="claude-code-mobile" data-view={view} style={{ position: 'absolute', inset: 0, background: U.bg, color: C.ink, overflow: 'hidden' }}>
      {view === 'session' && <SessionView {...props} />}
      {view === 'new' && <NewView {...props} />}
      {view === 'home' && <HomeView {...props} />}
      {view === 'drawer' && <DrawerView {...props} />}
    </div>
  );
}

export function ClaudeCodeMobile({ framed = true, scale = 1, time = '9:41', ...rest }: ClaudeCodeMobileProps) {
  const screen = <ClaudeCodeMobileScreen {...rest} />;
  if (!framed) return <div style={{ position: 'relative', width: W * scale, height: H * scale }}><div style={{ position: 'absolute', width: W, height: H, transform: `scale(${scale})`, transformOrigin: '0 0' }}>{screen}</div></div>;
  return <IPhoneFrame ink="#fff" bg={U.bg} time={time} scale={scale} w={W} h={H}>{screen}</IPhoneFrame>;
}

/*
 * The CHAT side of the same app, for contrast only: a menu button, a ghost (incognito) button, a
 * greeting in the serif and "Message Claude or hold to talk". Supersuit's work never happens here; a
 * video shows it greyed (`dim`) beside the Code side lit. The reference's asterisk is the maker's mark
 * and is not drawn.
 */
export function ClaudeChatMobileScreen({ greeting = 'Evening thoughts', dim = 0 }: { greeting?: string; dim?: number }) {
  return (
    <div data-screen="claude-chat-mobile" style={{ position: 'absolute', inset: 0, background: U.bg, color: C.ink, fontFamily: C.sans, filter: dim > 0 ? `grayscale(${dim}) brightness(${1 - 0.45 * dim})` : 'none' }}>
      <div style={{ position: 'absolute', left: 20, right: 20, top: P.headY, display: 'flex' }}>
        <Circle size={44} bg="rgba(58,58,58,0.92)"><I d={D.menu} s={19} /></Circle>
        <span style={{ marginLeft: 'auto' }}><Circle size={44} bg="rgba(58,58,58,0.92)"><I d="M4 13V7a4 4 0 0 1 8 0v6l-1.4-1-1.3 1-1.3-1-1.3 1-1.3-1zM6.5 7.5h.01M9.5 7.5h.01" s={19} /></Circle></span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 486, textAlign: 'center', fontFamily: C.serif, fontSize: 28, color: '#d9d7cf' }}>{greeting}</div>
      <div data-part="composer" style={{ position: 'absolute', left: 16, right: 16, bottom: 34, height: 50, borderRadius: 25, background: U.field, display: 'flex', alignItems: 'center', gap: 10, padding: '0 6px' }}>
        <Circle size={36}><I d={D.plus} s={17} /></Circle>
        <span style={{ flex: 1, fontSize: 18, color: 'rgba(255,255,255,0.45)' }}>Message Claude or hold to talk</span>
        <Circle size={36}><I d={D.mic} s={17} /></Circle>
        <Circle size={36} bg="#f4f3ef"><svg width="17" height="17" viewBox="0 0 16 16">{[3, 5.5, 8, 10.5, 13].map((x, i) => <path key={x} d={`M${x} ${8 - [2, 4, 5.5, 3.5, 1.5][i]}v${2 * [2, 4, 5.5, 3.5, 1.5][i]}`} stroke="#141414" strokeWidth="1.4" strokeLinecap="round" />)}</svg></Circle>
      </div>
    </div>
  );
}

export function ClaudeChatMobile({ framed = true, scale = 1, time = '9:41', ...rest }: { greeting?: string; dim?: number; framed?: boolean; scale?: number; time?: string }) {
  const screen = <ClaudeChatMobileScreen {...rest} />;
  if (!framed) return <div style={{ position: 'relative', width: W * scale, height: H * scale }}><div style={{ position: 'absolute', width: W, height: H, transform: `scale(${scale})`, transformOrigin: '0 0' }}>{screen}</div></div>;
  return <IPhoneFrame ink="#fff" bg={U.bg} time={time} scale={scale} w={W} h={H}>{screen}</IPhoneFrame>;
}

export const CLAUDE_PHONE = { w: W, h: H };

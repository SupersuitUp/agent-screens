import React from 'react';
import { CLAUDE_CODE as C } from './tokens';
import { enterStyle, growOf, streamOpacity } from './motion';

/*
 * What a chat inside a Claude Code session is made of, as the Claude app draws it on the Code side
 * (reference captures of the real desktop and iPhone apps, 2026-11-14, kept privately and compared on a
 * proof page). A video passes these as data, recast to the made-up Nate and Hollis; the screen draws them.
 *
 * Nothing here is a terminal: the reply is prose in the sans face; work is a quiet grey row that folds
 * ("Ran 3 commands, finished a background command ›"); the person's turn is a soft bubble on the right;
 * a named link is underlined in the text's own colour (the app draws no blue links); a defined word
 * carries an underlined ⓘ; while Pluma works, an orange "Generating…" line counts the running tasks.
 *
 * A question the agent asks with AskUserQuestion is its own kind, `question` (2026-11-23: a question that
 * fell back to `card` flattened the options into one paragraph). It draws the board: a
 * small header, the question, one numbered row per option with its description under it, "(Recommended)"
 * after the label the agent marked, and the Other row last. Its layout follows the board's parts as the tool
 * defines them; it is not yet compared with a capture of the app's own board.
 */

/** One run of text: plain, bold, a named link (`hot` 0..1 rings it, as a tap lands), an ⓘ mark, or a quote block (a
 * markdown `> ` block, drawn as the app draws one: a grey bar on the left, the words indented). */
export type Inline = string | { b: string } | { link: string; hot?: number } | { info: true } | { quote: string };

export type QuestionOption = { label: string; description?: string; recommended?: boolean };

export type ToolIcon = 'none' | 'list' | 'terminal' | 'agent';
export type Msg =
  | { kind: 'user'; text: Inline[] | string }
  | { kind: 'reply'; text: Inline[] | string; bullets?: (Inline[] | string)[]; actions?: boolean }
  /** a folded work row: "Ran 4 commands, updated plan ›"; `running` greys it as live; `warn` adds ⚠ */
  | { kind: 'tool'; text: string; icon?: ToolIcon; running?: boolean; warn?: boolean }
  /** the agents a step started (kept for older clips; the app itself shows "Running agent" rows) */
  | { kind: 'agents'; rows: { name: string; task: string; done?: boolean }[] }
  /** a boxed question or summary, with a small line under it */
  | { kind: 'card'; text: string; sub?: string }
  /** an AskUserQuestion board: the question, numbered options (one `recommended`), and the Other row unless
   *  `other` is false; `picked` lights the row a tap chose (its index, or options.length for Other) */
  | { kind: 'question'; header?: string; question: string; options: QuestionOption[]; other?: boolean; picked?: number }
  /** a muted status line: "7 background tasks completed" */
  | { kind: 'note'; text: string }
  /** the live line while a turn runs: orange "Generating…" and, in blue, how many tasks run */
  | { kind: 'status'; verb?: string; tasks?: number };

const runText = (r: Inline) => (typeof r === 'string' ? r : 'b' in r ? r.b : 'link' in r ? r.link : 'quote' in r ? r.quote : ' ⓘ');
const textOf = (t: Inline[] | string) => (typeof t === 'string' ? t : t.map(runText).join(''));

/** How many characters a message carries, for streaming it in. */
export function msgLength(m: Msg): number {
  if (m.kind === 'reply') return textOf(m.text).length + (m.bullets ?? []).reduce((n, b) => n + textOf(b).length, 0);
  if (m.kind === 'agents') return m.rows.length * 12;
  if (m.kind === 'status') return 12;
  if (m.kind === 'question') return m.question.length + m.options.reduce((n, o) => n + o.label.length + (o.description ?? '').length, 0);
  if (m.kind === 'user') return textOf(m.text).length;
  return m.text.length;
}

/** Cut inline runs to `n` characters. */
export function cutInline(t: Inline[] | string, n: number): Inline[] {
  const runs = typeof t === 'string' ? [t] : t;
  const out: Inline[] = [];
  let left = n;
  for (const r of runs) {
    if (left <= 0) break;
    if (typeof r === 'object' && 'info' in r) { out.push(r); left -= 2; continue; }
    const s = runText(r);
    const k = Math.min(s.length, left);
    left -= k;
    if (typeof r === 'string') out.push(s.slice(0, k));
    else if ('b' in r) out.push({ b: s.slice(0, k) });
    else if ('link' in r) out.push({ ...r, link: s.slice(0, k) });
    else if ('quote' in r) out.push({ quote: s.slice(0, k) });
  }
  return out;
}

/** The inline runs from character `from` on (the counterpart of cutInline). */
export function sliceInline(t: Inline[] | string, from: number): Inline[] {
  const runs = typeof t === 'string' ? [t] : t;
  const out: Inline[] = [];
  let skip = from;
  for (const r of runs) {
    if (typeof r === 'object' && 'info' in r) { if (skip <= 0) out.push(r); skip -= 2; continue; }
    const s = runText(r);
    const k = Math.max(0, Math.min(s.length, skip));
    skip -= s.length;
    if (k >= s.length) continue;
    const rest = s.slice(k);
    if (typeof r === 'string') out.push(rest);
    else if ('b' in r) out.push({ b: rest });
    else if ('link' in r) out.push({ ...r, link: rest });
    else if ('quote' in r) out.push({ quote: rest });
  }
  return out;
}

/** A reply still streaming in: its last `fresh` characters are a chunk that is fading in, `p` (0..1) of the way. */
export type StreamTail = { fresh: number; p: number };

/**
 * The messages as they stand when `progress` (0..1) of the conversation has streamed in. Whole user
 * turns, rows and cards appear at once; a reply types in, as the app streams it. progress 1 = all.
 */
export function revealMessages(msgs: Msg[], progress = 1): Msg[] {
  if (progress >= 1) return msgs;
  const total = msgs.reduce((n, m) => n + msgLength(m), 0);
  let left = Math.max(0, progress) * total;
  const out: Msg[] = [];
  for (const m of msgs) {
    if (left <= 0) break;
    const len = msgLength(m);
    if (left >= len || m.kind !== 'reply') { out.push(m); left -= len; continue; }
    const head = textOf(m.text).length;
    if (left <= head) out.push({ kind: 'reply', text: cutInline(m.text, Math.round(left)) });
    else {
      let rest = left - head;
      const bullets: Inline[][] = [];
      for (const b of m.bullets ?? []) { if (rest <= 0) break; const L = textOf(b).length; bullets.push(cutInline(b, Math.round(Math.min(L, rest)))); rest -= L; }
      out.push({ kind: 'reply', text: m.text, bullets });
    }
    left = 0;
  }
  return out;
}

/** The same messages with every named link ringed by `hot` (0..1): the moment a tap lands on it. */
export function withHotLinks(msgs: Msg[], hot: number): Msg[] {
  return msgs.map((m) => (m.kind === 'reply' && typeof m.text !== 'string' ? { ...m, text: m.text.map((r) => (typeof r === 'object' && 'link' in r ? { ...r, hot } : r)) } : m));
}

/** The underlined circle-i the app puts after a defined word. */
export const InfoMark = ({ size }: { size: number }) => (
  <span data-part="info-mark" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size * 0.95, height: size * 0.95, borderRadius: '50%', border: `1px solid ${C.ink}`, fontSize: size * 0.62, lineHeight: 1, margin: `0 ${size * 0.12}px`, verticalAlign: 'middle', textDecoration: 'underline', textUnderlineOffset: size * 0.2, boxSizing: 'border-box', transform: 'translateY(-1px)' }}>i</span>
);

export function Runs({ text, size, tone = 'ink' }: { text: Inline[] | string; size: number; tone?: 'ink' | 'blue' }) {
  const runs = typeof text === 'string' ? [text] : text;
  return (
    <>
      {runs.map((r, i) => {
        if (typeof r === 'string') return <React.Fragment key={i}>{r}</React.Fragment>;
        if ('b' in r) return <strong key={i} style={{ fontWeight: 600 }}>{r.b}</strong>;
        if ('info' in r) return <InfoMark key={i} size={size} />;
        if ('quote' in r) return <span key={i} data-part="quote" style={{ display: 'block', borderLeft: `3px solid ${C.mute}`, paddingLeft: size * 0.75, margin: `${size * 0.35}px 0`, color: C.ink, whiteSpace: 'pre-wrap' }}>{r.quote}</span>;
        const hot = r.hot ?? 0;
        return (
          <span key={i} data-link={r.link} style={{ color: tone === 'blue' ? C.blue : C.ink, textDecoration: 'underline', textDecorationColor: tone === 'blue' ? C.blue : C.linkLine, textUnderlineOffset: size * 0.2, textDecorationThickness: Math.max(1, size / 16), borderRadius: 4, background: hot > 0 ? `rgba(255,255,255,${0.16 * hot})` : 'transparent', boxShadow: hot > 0 ? `0 0 0 ${3 * hot}px rgba(255,255,255,${0.35 * hot})` : 'none' }}>{r.link}</span>
        );
      })}
    </>
  );
}

const Chevron = ({ size, color = C.mute }: { size: number; color?: string }) => (
  <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 10 10" style={{ marginLeft: size * 0.35, verticalAlign: 'middle' }}><path d="M3.5 1.8 L6.8 5 L3.5 8.2" fill="none" stroke={color} strokeWidth={1.3} strokeLinecap="round" /></svg>
);

const TOOL_ICON: Record<Exclude<ToolIcon, 'none'>, string> = {
  list: 'M5.5 4h8M5.5 8h8M5.5 12h8M2.3 4h.4M2.3 8h.4M2.3 12h.4',
  terminal: 'M2.5 4.5 5.5 8l-3 3.5M7.5 12h6',
  agent: 'M8 2.2 13.8 8 8 13.8 2.2 8Z',
};
export const ToolGlyph = ({ icon, size, color = C.mute }: { icon: Exclude<ToolIcon, 'none'>; size: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ flex: 'none', marginRight: size * 0.55, verticalAlign: 'middle' }}><path d={TOOL_ICON[icon]} fill="none" stroke={color} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** A spinner as the app draws a running task: a thin ring with a gap. */
export const Spinner = ({ size, color = C.mute, turn = 0 }: { size: number; color?: string; turn?: number }) => (
  <span style={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', border: `${Math.max(1.5, size / 7)}px solid ${color}`, borderTopColor: 'transparent', boxSizing: 'border-box', transform: `rotate(${turn}deg)`, flex: 'none' }} />
);

/** The orange "thinking" mark beside Generating…: three dots that turn. */
const Sparkle = ({ size, turn = 0 }: { size: number; turn?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ flex: 'none', transform: `rotate(${turn}deg)` }}>{[[8, 3], [3.5, 11], [12.5, 11]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.7} fill={C.accent} />)}</svg>
);

/** Copy and read-aloud, the two quiet icons under a finished reply on the phone. */
const ReplyActions = ({ size }: { size: number }) => (
  <div data-part="reply-actions" style={{ display: 'flex', gap: size * 1.6, marginTop: size * 0.9 }}>
    <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 16 16"><path d="M5.5 5.5h7v7h-7zM3.5 10.5v-7h7" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinejoin="round" /></svg>
    <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 16 16"><path d="M5 3.5v9l7.5-4.5z" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinejoin="round" /></svg>
  </div>
);

/** The AskUserQuestion board: header, question, numbered options with descriptions, the Other row. */
function QuestionBoard({ q, body, style, onPick, tap }: { q: Extract<Msg, { kind: 'question' }>; body: number; style: React.CSSProperties; onPick?: (index: number) => void; tap?: string }) {
  const rows = [...q.options.map((o) => ({ ...o, other: false })), ...(q.other === false ? [] : [{ label: 'Other', description: 'Type your own answer', recommended: false, other: true }])];
  return (
    <div data-kind="question" style={{ ...style, border: `1px solid ${C.line}`, borderRadius: 10, padding: `${body * 0.8}px ${body}px` }}>
      {q.header && <div data-part="header" style={{ fontSize: body * 0.78, color: C.mute, marginBottom: body * 0.35 }}>{q.header}</div>}
      <div data-part="question" style={{ fontWeight: 600, marginBottom: body * 0.6 }}>{q.question}</div>
      {rows.map((o, j) => {
        const picked = q.picked === j;
        const row: React.CSSProperties = { display: 'flex', gap: body * 0.65, alignItems: 'flex-start', padding: `${body * 0.45}px ${body * 0.5}px`, borderRadius: 7, background: picked ? C.rowOn : 'transparent' };
        const inner = (
          <>
            <span data-part="number" style={{ flex: 'none', width: body * 1.35, height: body * 1.35, borderRadius: 5, border: `1px solid ${C.line}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: body * 0.75, color: C.mute }}>{j + 1}</span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block' }}>{o.recommended ? `${o.label} (Recommended)` : o.label}</span>
              {o.description && <span data-part="description" style={{ display: 'block', fontSize: body * 0.88, color: C.mute }}>{o.description}</span>}
            </span>
          </>
        );
        // With onPick, each option (never the Other row) is a real button the host can tap. The button keeps the
        // row's exact geometry and resets what a browser gives a button, so the picture does not move.
        if (onPick && !o.other) {
          return (
            <button key={j} type="button" data-part="question-option" data-index={j} data-tap={tap ? `${tap}:${j}` : undefined} data-picked={picked ? 'true' : undefined} data-recommended={o.recommended ? 'true' : undefined} onClick={() => onPick(j)} style={{ ...row, boxSizing: 'border-box', appearance: 'none', border: 'none', margin: 0, textAlign: 'left', width: '100%', font: 'inherit', color: 'inherit', cursor: 'pointer' }}>
              {inner}
            </button>
          );
        }
        return (
          <div key={j} data-part={o.other ? 'other' : 'option'} data-tap={tap ? `${tap}:${j}` : undefined} data-picked={picked ? 'true' : undefined} data-recommended={o.recommended ? 'true' : undefined} style={row}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

/** What a host may move in a chat: each message's enter progress, a streaming reply's fresh chunk, reduced motion. */
export type ChatMotion = {
  enter?: (number | undefined)[];
  stream?: (StreamTail | undefined)[];
  reduced?: boolean;
  /**
   * a row opening up inside the list (not at its end): its drawn height `h` (the host's layout) and linear progress `p`
   * of the expand; the row and its gap grow from 0 (growOf), so what is under it slides down
   */
  grow?: ({ h: number; p: number } | undefined)[];
  /** a host's stable id per message: each row of a `question` then carries `data-tap="<id>:<row>"` (Other last), so a host can name what a finger taps */
  taps?: (string | undefined)[];
};

/**
 * The message column, dark. `body`/`line` set the text size (16/23 on the desktop app, 19/27 on the
 * iPhone); `toolIcons` draws the phone's list icon before a folded row; `turn` spins live marks; `onPick`
 * makes each option of a `question` a button (`data-part="question-option"`, `data-index`) that calls it.
 * Motion (motion.ts): `enter[i]` is message i's enter progress 0..1 (left out: at rest), drawn with the measured fade-up
 * or step-in; `stream[i]` fades a streaming reply's newest chunk; `reduced` draws no rise and no ease.
 */
/** A row opening up fades its growing (bottom) edge over `px`, so the clip never shows a half-cut line of text. */
const edgeFade = (px: number): React.CSSProperties => {
  const mask = `linear-gradient(to bottom, #000 calc(100% - ${Math.round(px * 100) / 100}px), transparent)`;
  return { WebkitMaskImage: mask, maskImage: mask };
};

export function ChatColumn({ msgs, body, line, bubbleMax = '82%', gap = 18, turn = 0, toolIcons = false, linkTone = 'ink', onPick, enter, stream, reduced = false, taps, grow }: { msgs: Msg[]; body: number; line: number; bubbleMax?: string | number; gap?: number; turn?: number; toolIcons?: boolean; linkTone?: 'ink' | 'blue'; onPick?: (index: number) => void } & ChatMotion) {
  return (
    <div style={{ fontFamily: C.sans, fontSize: body, lineHeight: `${line}px`, color: C.ink }}>
      {msgs.map((m, i) => {
        const g = grow?.[i] ? growOf(grow[i]!.h, gap, grow[i]!.p, reduced) : undefined;
        const mb: React.CSSProperties = { marginBottom: g ? g.gap : gap, ...enterStyle(m.kind, enter?.[i], reduced), ...(g ? { maxHeight: g.height, overflow: 'hidden', ...edgeFade(Math.min(line, g.height)) } : {}) };
        switch (m.kind) {
          case 'user':
            return (
              <div key={i} data-kind="user" style={{ display: 'flex', justifyContent: 'flex-end', ...mb, marginTop: i ? gap * 0.6 : 0 }}>
                <div style={{ maxWidth: bubbleMax, background: C.bubble, borderRadius: C.desk.bubbleR, padding: `${body * 0.75}px ${body}px`, whiteSpace: 'pre-wrap' }}>{typeof m.text === 'string' ? m.text : <Runs text={m.text} size={body} tone={linkTone} />}</div>
              </div>
            );
          case 'reply':
            return (
              <div key={i} data-kind="reply" style={mb}>
                <div>{(() => {
                  const st = stream?.[i];
                  const len = textOf(m.text).length;
                  if (!st || st.fresh <= 0 || st.p >= 1) return <Runs text={m.text} size={body} tone={linkTone} />;
                  const cut = Math.max(0, len - st.fresh);
                  return <><Runs text={cutInline(m.text, cut)} size={body} tone={linkTone} /><span data-part="stream-fresh" style={{ opacity: Math.round(streamOpacity(st.p, reduced) * 1000) / 1000 }}><Runs text={sliceInline(m.text, cut)} size={body} tone={linkTone} /></span></>;
                })()}</div>
                {m.bullets && m.bullets.length > 0 && (
                  <ul style={{ margin: `${body * 0.5}px 0 0`, paddingLeft: body * 2.2 }}>
                    {m.bullets.map((b, j) => <li key={j} style={{ marginBottom: body * 0.25 }}><Runs text={b} size={body} tone={linkTone} /></li>)}
                  </ul>
                )}
                {m.actions && <ReplyActions size={body} />}
              </div>
            );
          case 'tool': {
            const icon = m.icon ?? (toolIcons ? 'list' : 'none');
            const col = m.running ? C.faint : C.mute;
            return (
              <div key={i} data-kind="tool" style={{ ...mb, color: col, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center' }}>
                {icon !== 'none' && <ToolGlyph icon={icon} size={body * 1.05} color={col} />}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.text}</span>
                {m.warn && <span style={{ marginLeft: body * 0.4, fontSize: body * 0.8 }}>⚠</span>}
                <Chevron size={body} color={col} />
              </div>
            );
          }
          case 'note':
            return <div key={i} data-kind="note" style={{ ...mb, color: C.mute }}>{m.text}</div>;
          case 'status':
            return (
              <div key={i} data-kind="status" style={{ ...mb, display: 'flex', alignItems: 'center', gap: body * 0.5, fontSize: body * 0.9 }}>
                {m.verb !== undefined && <><Sparkle size={body} turn={turn} /><span style={{ color: C.accent }}>{m.verb}</span></>}
                {m.verb !== undefined && m.tasks ? <span style={{ color: C.mute }}>·</span> : null}
                {m.tasks ? <span style={{ color: C.blue }}>{m.tasks} running task{m.tasks === 1 ? '' : 's'}</span> : null}
              </div>
            );
          case 'card':
            return (
              <div key={i} data-kind="card" style={{ ...mb, border: `1px solid ${C.line}`, borderRadius: 8, padding: `${body * 0.75}px ${body}px`, maxWidth: '78%' }}>
                <div style={{ fontSize: body * 0.93, fontWeight: 500 }}>{m.text}</div>
                {m.sub && <div style={{ fontSize: body * 0.93, color: C.mute, marginTop: body * 0.15 }}>{m.sub}</div>}
              </div>
            );
          case 'question':
            return <QuestionBoard key={i} q={m} body={body} style={mb} onPick={onPick} tap={taps?.[i]} />;
          case 'agents':
            return (
              <div key={i} data-kind="agents" style={mb}>
                {m.rows.map((r, j) => (
                  <div key={j} style={{ display: 'flex', alignItems: 'center', color: r.done ? C.mute : C.faint, marginBottom: body * 0.3, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                    <ToolGlyph icon="agent" size={body * 1.05} color={r.done ? C.mute : C.faint} />{r.done ? 'Ran agent' : 'Running agent'}<span style={{ marginLeft: body * 0.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.task}</span><Chevron size={body} />
                  </div>
                ))}
              </div>
            );
        }
        return null;
      })}
    </div>
  );
}

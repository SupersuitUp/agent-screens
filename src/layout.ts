import type { Msg, QuestionOption } from './chat';
import { CLAUDE_CODE as C } from './tokens';
import { growOf } from './motion';

/*
 * Where the chat's messages sit, worked out from the same numbers ChatColumn draws with, so a host can move the list
 * (ease the follow to the newest message) and find a row (a finger tapping an option) without measuring the page.
 * Text width is an estimate: each character's advance in the face the screens fall back to (Inter), word by word,
 * the way a browser wraps. A long paragraph can be a line off; heights move by whole lines, so a host that eases by
 * these heights is off by at most that line at the end of an ease.
 */

/** A chat column's numbers: its width in px and the ChatColumn props that set its sizes. */
export type ChatMetrics = { width: number; body: number; line: number; gap: number; bubbleMax: number };

/** The phone's session view: where the chat column sits on the 440 x 956 screen, and its numbers. */
const P = C.phone;
export const PHONE_CHAT = {
  /** the visible band of the chat, top and bottom, in screen px */
  top: 54 + 30,
  bottom: P.h - (34 + P.composerH + 14),
  left: P.pad,
  right: P.pad + 4,
  /** the column's bottom sits this far above the band's bottom when the list is at rest */
  rest: 6,
  metrics: { width: P.w - P.pad - (P.pad + 4), body: P.body, line: P.line, gap: 22, bubbleMax: 0.86 } as ChatMetrics,
};

/** The phone composer's send button, in screen px (PhoneComposer: a 36 px circle 6 px in from the field's right end). */
export const PHONE_SEND = { x: P.w - P.pad - 6 - 36, y: P.h - 34 - P.composerH + (P.composerH - 36) / 2, w: 36, h: 36 };

// one character's advance in em, in Inter at text weights
const NARROW = new Set("il|!.,:;'`ı");
const SEMI = new Set('jft()[]{}"/\\-–');
function advance(ch: string): number {
  if (ch === ' ') return 0.27;
  if (NARROW.has(ch)) return 0.26;
  if (SEMI.has(ch)) return 0.34;
  if (ch === 'r') return 0.39;
  if (ch === 'm' || ch === 'w') return 0.84;
  if (ch === 'M' || ch === 'W') return 0.95;
  if (ch === '—') return 1;
  if (/[A-Z]/.test(ch)) return 0.68;
  if (/[0-9]/.test(ch)) return 0.6;
  if (/[a-z]/.test(ch)) return 0.55;
  if ((ch.codePointAt(0) ?? 0) > 0x2000) return 1.1;
  return 0.5;
}

/** The width of a run of text at a font size, in px (bold: a little wider). */
export function textWidth(s: string, size: number, bold = false): number {
  let w = 0;
  for (const ch of s) w += advance(ch);
  return w * size * (bold ? 1.04 : 1);
}

/** How many lines a text wraps to in a box `maxW` px wide: word by word, a word longer than a line broken where it must. */
export function lineCount(s: string, maxW: number, size: number, bold = false): number {
  if (maxW <= 0) return 1;
  let lines = 0;
  for (const para of String(s).split('\n')) {
    lines++;
    let x = 0;
    for (const word of para.split(/(?<= )/)) {
      const w = textWidth(word, size, bold);
      const bare = textWidth(word.trimEnd(), size, bold);
      if (x > 0 && x + bare > maxW) { lines++; x = 0; }
      if (bare > maxW) { lines += Math.floor(bare / maxW); x = bare % maxW; continue; }
      x += w;
    }
  }
  return Math.max(1, lines);
}

const plain = (t: unknown): string => (typeof t === 'string' ? t : Array.isArray(t) ? t.map((r) => (typeof r === 'string' ? r : 'b' in r ? r.b : 'link' in r ? r.link : 'quote' in r ? r.quote : ' ⓘ')).join('') : '');

/** A board's rows, in px from the board's top edge: each option, then the Other row unless `other` is false. */
export function questionRows(q: { header?: string; question: string; options: QuestionOption[]; other?: boolean }, m: ChatMetrics): { top: number; height: number; other: boolean }[] {
  const b = m.body;
  const inner = m.width - 2 - 2 * b;
  let y = 1 + b * 0.8;
  if (q.header) y += m.line + b * 0.35;
  y += lineCount(q.question, inner, b, true) * m.line + b * 0.6;
  const textW = inner - b - b * 1.35 - b * 0.65;
  const rows = [...q.options.map((o) => ({ ...o, other: false })), ...(q.other === false ? [] : [{ label: 'Other', description: 'Type your own answer', recommended: false, other: true }])];
  return rows.map((o) => {
    const label = o.recommended ? `${o.label} (Recommended)` : o.label;
    const lines = lineCount(label, textW, b) + (o.description ? lineCount(o.description, textW, b * 0.88) : 0);
    const height = b * 0.9 + Math.max(b * 1.35, lines * m.line);
    const row = { top: y, height, other: o.other };
    y += height;
    return row;
  });
}

/** One message's drawn height (without the gap under it). */
export function messageHeight(msg: Msg, m: ChatMetrics): number {
  const b = m.body, L = m.line, W = m.width;
  switch (msg.kind) {
    case 'user': return lineCount(plain(msg.text), W * m.bubbleMax - 2 * b, b) * L + 1.5 * b;
    case 'reply': {
      let h = lineCount(plain(msg.text), W, b) * L;
      if (msg.bullets?.length) h += b * 0.5 + msg.bullets.reduce((n, x) => n + lineCount(plain(x), W - b * 2.2, b) * L + b * 0.25, 0);
      if (msg.actions) h += b * 0.9 + b * 1.1;
      return h;
    }
    case 'tool': case 'status': return L;
    case 'note': return lineCount(msg.text, W, b) * L;
    case 'card': return 2 + 1.5 * b + lineCount(msg.text, W * 0.78 - 2 - 2 * b, b * 0.93) * L + (msg.sub ? b * 0.15 + lineCount(msg.sub, W * 0.78 - 2 - 2 * b, b * 0.93) * L : 0);
    case 'agents': return msg.rows.length * (L + b * 0.3);
    case 'question': { const rows = questionRows(msg, m); const last = rows.at(-1); return (last ? last.top + last.height : 1 + b * 0.8) + b * 0.8 + 1; }
  }
  return L;
}

/**
 * The column's layout: each message's top and height from the column's top, and the column's whole height (each
 * message carries the gap under it; ChatColumn's top margin on a person's turn collapses into the gap above it).
 * `grow` is the host's ChatMotion.grow: a row opening up counts only what it has grown to.
 */
export function chatLayout(msgs: Msg[], m: ChatMetrics, grow?: ({ h: number; p: number } | undefined)[]): { tops: number[]; heights: number[]; total: number } {
  const tops: number[] = [], heights: number[] = [];
  let y = 0;
  msgs.forEach((msg, i) => {
    // a row still opening up (ChatMotion.grow) takes only the part of its height and gap it has grown to
    const g = grow?.[i] ? growOf(grow[i]!.h, m.gap, grow[i]!.p) : undefined;
    const h = g ? g.height : messageHeight(msg, m);
    tops.push(y);
    heights.push(h);
    y += h + (g ? g.gap : m.gap);
  });
  return { tops, heights, total: y };
}

/*
 * How the Claude app's chat moves, as named numbers (read 2026-12-03 from the Claude Code session page in a signed-in
 * browser, read only: live getAnimations(), getComputedStyle and the stylesheet's @keyframes, at a ~351 px wide
 * viewport). Each constant says which row of that measurement it came from. A value the page did not show live is
 * marked `measured: false` and says what was picked instead.
 *
 * The screens stay pure: a host passes each message's enter progress (0..1, linear) and the list's scroll offset, and
 * the components draw them with these curves. Left out, nothing moves: the look is exactly as before.
 */

/** A cubic-bezier curve as CSS defines it, as a function of linear progress 0..1. */
export type Bezier = readonly [number, number, number, number];

/**
 * A new message (the person's bubble, a reply, a board, a card): opacity 0 to 1 and a 10 px rise to rest, over 300 ms.
 * Measured row: "Message fade-up (shared chat component)", keyframes `message-fade-up` (opacity from
 * --message-fade-up-from, default 0, to 1; translateY(10px) to 0). Its duration and easing were not shown live; the
 * controller's ruling of 2026-12-03 (Ruling 33) sets 300 ms and cubic-bezier(.22,1,.36,1), the curve of the measured
 * `timeline-block-enter` row.
 */
export const MESSAGE_ENTER = { opacityFrom: 0, rise: 10, ms: 300, easing: [0.22, 1, 0.36, 1] as Bezier, measured: 'keyframes' } as const;

/**
 * A work row (a folded tool row, the Working line, agent rows): opacity 0 to 1 and a 4 px rise, 300 ms, ease-out.
 * Measured row: "Step / panel row appear", animation `step-in` 0.3s ease-out, fill both (live computed style).
 */
export const STEP_ENTER = { opacityFrom: 0, rise: 4, ms: 300, easing: [0, 0, 0.58, 1] as Bezier, measured: true } as const;

/**
 * Following the newest message. Measured row: "Scroll container", scroll-behavior auto, overflow-anchor none: the real
 * app follows in JavaScript, and its duration could not be read without sending a message. OURS, not measured: the
 * life player eases the follow over 300 ms on the message-enter curve, because a jump is the jitter it exists to
 * remove (Ruling 33).
 */
export const SCROLL_FOLLOW = { ms: 300, easing: [0.22, 1, 0.36, 1] as Bezier, measured: false } as const;

/**
 * Streamed text. Measured row: "Streaming text", keyframes `fadeInTextReveal`, opacity 0 to 1 only, no rise. No
 * per-word spans or caret were seen. Each appended chunk fades in; the fade's length was not observed, so it uses the
 * generic `fade-in` row's 300 ms and its curve cubic-bezier(.25,.1,.35,1) (live computed style).
 */
export const STREAM_TEXT = { grows: 'appended chunks, each fading in', opacityFrom: 0, rise: 0, ms: 300, easing: [0.25, 0.1, 0.35, 1] as Bezier, measured: 'keyframes' } as const;

/** The Working label's shimmer. Measured row: "Working indicator text", `cds-shimmer-text-band`, 18000 ms, infinite. */
export const WORKING_SHIMMER = { ms: 18_000, easing: [0.714, 0.121, 0.211, 0.888] as Bezier, measured: true } as const;

/** The status dot. Measured row: "Status dot", `dframe-dot-blink` 1.2 s ease-in-out infinite, opacity .317 to .983. */
export const STATUS_DOT_BLINK = { ms: 1200, low: 0.317, high: 0.983, measured: true } as const;

/** Expanding or folding a row. Measured row: "Expand/collapse of rows", height and opacity 0.2s cubic-bezier(.32,.72,0,1). */
export const ROW_EXPAND = { ms: 200, easing: [0.32, 0.72, 0, 1] as Bezier, measured: true } as const;

/**
 * Reduced motion. Measured row: "prefers-reduced-motion", 174 `@media (prefers-reduced-motion: reduce)` rules that
 * turn off animation, transition, transform and opacity changes. So: no rise, no ease, a message is there at once.
 */
export const REDUCED_MOTION = { rise: 0, ms: 0 } as const;

/** Evaluate a CSS cubic-bezier at linear progress p (0..1): solve x(t) = p by Newton then bisection, return y(t). */
export function cubicBezier([x1, y1, x2, y2]: Bezier, p: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  const dx = (t: number) => 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
  let t = p;
  for (let i = 0; i < 8; i++) {
    const err = bx(t) - p;
    if (Math.abs(err) < 1e-6) return by(t);
    const d = dx(t);
    if (Math.abs(d) < 1e-6) break;
    t = Math.min(1, Math.max(0, t - err / d));
  }
  let lo = 0, hi = 1;
  t = p;
  for (let i = 0; i < 40; i++) {
    const x = bx(t);
    if (Math.abs(x - p) < 1e-7) break;
    if (x < p) lo = t; else hi = t;
    t = (lo + hi) / 2;
  }
  return by(t);
}

/** Which enter a message kind uses: work rows step in, everything else fades up. */
export const enterOf = (kind: string) => (kind === 'tool' || kind === 'status' || kind === 'agents' ? STEP_ENTER : MESSAGE_ENTER);

/**
 * The style of a message at enter progress p (0..1, linear; undefined = at rest). Nothing at rest, so a host that
 * passes no progress draws exactly what it drew before. Reduced motion: no rise, there at once.
 */
export function enterStyle(kind: string, p: number | undefined, reduced = false): { opacity?: number; transform?: string } {
  if (p === undefined || p >= 1) return {};
  if (reduced) return p > 0 ? {} : { opacity: 0 };
  const e = enterOf(kind);
  const k = cubicBezier(e.easing, Math.max(0, p));
  const opacity = e.opacityFrom + (1 - e.opacityFrom) * k;
  const rise = e.rise * (1 - k);
  return { opacity: Math.round(opacity * 1000) / 1000, transform: rise > 0.01 ? `translateY(${Math.round(rise * 100) / 100}px)` : undefined };
}

/** The opacity of a streamed chunk at progress p (0..1) of its fade. */
export const streamOpacity = (p: number, reduced = false) => (reduced ? (p > 0 ? 1 : 0) : STREAM_TEXT.opacityFrom + (1 - STREAM_TEXT.opacityFrom) * cubicBezier(STREAM_TEXT.easing, p));

/**
 * The scroll follow's left-over distance at progress p (0..1) of its ease: a list that grew by `h` px is drawn `h *
 * followLeft(p)` px lower and eases up to rest. Reduced motion: there at once.
 */
export const followLeft = (p: number, reduced = false) => (reduced || p >= 1 ? 0 : p <= 0 ? 1 : 1 - cubicBezier(SCROLL_FOLLOW.easing, p));

/**
 * A row that opens up inside the list rather than at its end (a work row above the Working line): its height and the
 * gap under it grow from 0, so the rows above slide up and the rows under it stay put instead of jumping. OURS, not
 * measured: it runs on SCROLL_FOLLOW's 300 ms and curve, so the rows above move exactly as they do when a message is
 * added at the end (ROW_EXPAND, the app's measured fold, is a person opening a row, and moves 53% of it in a frame).
 * `p` is linear progress 0..1; `h` the row's drawn height. Reduced motion: full size at once.
 */
export const ROW_OPEN = { ms: SCROLL_FOLLOW.ms, easing: SCROLL_FOLLOW.easing, measured: false } as const;
export function growOf(h: number, gap: number, p: number | undefined, reduced = false): { height: number; gap: number } | undefined {
  if (p === undefined || p >= 1 || reduced) return undefined;
  const k = cubicBezier(ROW_OPEN.easing, Math.max(0, p));
  return { height: Math.round(h * k * 100) / 100, gap: Math.round(gap * k * 100) / 100 };
}

/*
 * The screens' tokens: every colour, face, size and radius a real screen uses, read off a dated reference
 * capture (the captures are kept privately; references.json says when each screen was last compared). A
 * component reads its numbers from here, never from a guess, so a refresh changes this file.
 *
 * Sizes are CSS px of the reference viewport. A component draws at those sizes and takes a `scale`.
 * Faces are named by family only. A face the reference uses that nobody may ship (the Claude app's own
 * face, SF Pro) is named first with the nearest open face after it, so a machine that has the real face
 * draws it and every other machine stays close.
 */

/**
 * The Claude app's Code side, dark (captures of the real desktop app and iPhone screens, 2026-11-14; the desktop
 * reference is 2778x2156 at 2x, so 1389x1078 CSS px; the iPhone is 440x956 points). Read off the
 * references with a pixel sampler: grounds, the sidebar, the selected toggle and row, the composer.
 */
export const CLAUDE_CODE = {
  page: '#191919',
  side: '#202021',
  panel: '#191919',
  line: 'rgba(255,255,255,0.09)',
  bubble: '#2b2b2b',
  composer: '#303030',
  composerEdge: 'rgba(255,255,255,0.09)',
  toggle: '#303031',
  toggleOn: '#494949',
  rowOn: '#424242',
  btnOn: '#4c4c4c',
  ink: 'rgba(255,255,255,0.93)',
  mute: 'rgba(255,255,255,0.55)',
  faint: 'rgba(255,255,255,0.38)',
  linkLine: 'rgba(255,255,255,0.45)',
  blue: '#7AA5E6',
  amber: '#F0B643',
  traffic: '#434344',
  accent: '#E0704E',
  green: '#4A9F39',
  sans: '"anthropic-sans", "Inter", -apple-system, "Helvetica Neue", Arial, sans-serif',
  serif: '"anthropic-serif", "Source Serif 4", Georgia, "Times New Roman", serif',
  /** the desktop app at 1389x1078 CSS px */
  desk: { w: 1389, h: 1078, body: 16, line: 23, side: 16, small: 14, label: 14.5, sideW: 458, panelW: 352, topH: 49, col: 456, bubbleR: 12, composerR: 12, composerH: 46, composerW: 506 },
  /** the iPhone, 440x956 points */
  phone: { w: 440, h: 956, body: 19, line: 27, pad: 16, headY: 62, headH: 43, composerR: 25, composerH: 50, title: 18, label: 15, row: 17, sub: 14 },
  /** the iPhone composer's grounds: the field, its round buttons, the send button before there is text */
  phoneUi: { bg: '#151515', field: '#343434', fieldEdge: 'rgba(255,255,255,0.08)', round: '#444444', pill: '#2c2c2c', pillEdge: 'rgba(255,255,255,0.10)', sendIdle: '#68473A', send: '#C96442', tab: '#67635F', drawer: '#1C1C1C', rowOn: '#3A3A3A' },
};

/** iOS: lock screen, notification platter and banner (Apple HIG, Notifications, 2026-11-14). */
export const IOS = {
  sans: '-apple-system, "SF Pro Text", "Inter", "Helvetica Neue", Arial, sans-serif',
  display: '-apple-system, "SF Pro Display", "Inter", "Helvetica Neue", Arial, sans-serif',
  platter: 'rgba(245,245,245,0.72)',
  platterDark: 'rgba(30,30,30,0.62)',
  ink: '#111111',
  soft: 'rgba(60,60,67,0.6)',
  radius: 24,
  iconR: 9,
};

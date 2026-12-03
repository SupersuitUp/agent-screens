import type { Msg } from './chat';

/*
 * Sample content for the screens' gallery and tests, and a starting point for a video. Every name here is made
 * up: Nate and his Hollis Provisions, the Corbetts and Joan (his customers), Priya and Odette.
 *
 * The shape of every busy chat below (a person's turn, folded work rows, running agents, short replies, a reply
 * ending in a named link) follows a real Claude Code session of 2026-11-14, recast row by row to Nate's spring
 * order quote. The phone rows and states (Running, Ran 2 commands (1 failed), Running agent, Generating… with
 * its running tasks) follow an iPhone walk-through of the same day, recast. The review, approval, Recommended
 * and menu words are example content written for Supertools layout captures.
 */

/** A run of words with named links, as Supertools draws a fact (the engine's Supertools `Words`). */
export type Words = string | { link: string } | (string | { link: string })[];

export const RECENTS: { repo: string; sessions: { title: string; emoji?: string; dot?: 'amber' | 'grey' }[] }[] = [
  { repo: 'nate-workspace', sessions: [
    { title: 'Spring Order Quote', emoji: '🍞' },
    { title: 'Weekly Delivery Schedule', emoji: '🗓️', dot: 'amber' },
    { title: 'Flour Supplier Comparison', emoji: '🌾' },
    { title: 'Holiday Pie Order Flyer', emoji: '🥧', dot: 'grey' },
  ] },
  { repo: 'hollis-workspace', sessions: [
    { title: 'Oven Repair Estimate', emoji: '🔥', dot: 'grey' },
  ] },
];

/** Code's home on the phone: the sessions, each running or resting, in its repository. */
export const PHONE_SESSIONS = [
  { title: 'Spring Order Quote', emoji: '🍞', running: true },
  { title: 'Weekly Delivery Schedule', emoji: '🗓️', running: true },
  { title: 'Flour Supplier Comparison', emoji: '🌾' },
  { title: 'Holiday Pie Order Flyer', emoji: '🥧', running: true },
  { title: 'Oven Repair Estimate', emoji: '🔥', repo: 'hollis-workspace' },
  { title: 'Website Services Page', emoji: '🖥️', dot: true },
];
export const DEVICES = ['Nates-MacBook-Pro', 'Hollis-Office-PC'];

export const BUSY: Msg[] = [
  { kind: 'user', text: "Draft the Corbetts' spring order quote from Tuesday's store visit, and check the bakery can start the week of March 9." },
  { kind: 'tool', text: 'Ran 2 commands, updated plan' },
  { kind: 'reply', text: ["Last year's orders and Tuesday's notes agree: fourteen stores, with the same Monday drop. Pricing the ", { b: 'rye loaves' }, ' and checking the bakery calendar now.'] },
  { kind: 'tool', icon: 'agent', running: true, text: 'Running agent: Pricing the rye loaves and the sourdough' },
  { kind: 'tool', icon: 'agent', running: true, text: 'Running agent: Checking the bakery calendar for March 9' },
  { kind: 'tool', text: 'Ran 5 commands, finished a background command' },
  { kind: 'reply', text: 'The bakery has room the week of March 9, and two routes cover it.' },
  { kind: 'tool', text: 'Ran 6 commands, updated plan' },
  { kind: 'reply', text: [{ b: 'Done.' }, " The draft is written. Now I'm putting it where you can read it properly."] },
  { kind: 'status', verb: 'Generating…', tasks: 2 },
];

export const LINK_REPLY: Msg = {
  kind: 'reply',
  text: ['The spring order quote for the Corbetts is ready on ', { link: 'the review page' }, '. One call in it is yours: which sourdough goes on their shelves', { info: true }, '.'],
  actions: true,
};

export const MOBILE: Msg[] = [
  { kind: 'reply', text: "Last year's orders and Tuesday's notes agree: fourteen stores, with the same Monday drop. The bakery has room the week of March 9.", actions: true },
  { kind: 'tool', text: 'Ran 3 commands' },
  LINK_REPLY,
  { kind: 'status', tasks: 1 },
];

/** A turn in progress on the phone, as the walk-through shows one. */
export const MOBILE_BUSY: Msg[] = [
  { kind: 'reply', text: 'The bakery has room the week of March 9, and two routes cover it.' },
  { kind: 'tool', icon: 'terminal', running: true, text: 'Running' },
  { kind: 'tool', icon: 'list', warn: true, text: 'Ran 2 commands (1 failed)' },
  { kind: 'tool', icon: 'agent', running: true, text: 'Running agent' },
  { kind: 'status', verb: 'Generating…', tasks: 3 },
];

export const REVIEW = {
  kicker: 'Review · A quote to check before it goes to the Corbetts, and one call.',
  title: 'Spring order quote for the Corbetts',
  status: 'Read, waiting for your answer',
  meta: [['Started', 'Nov 13, 2026, 7:48 AM'], ['Pass', '1'], ['Started by', 'Pluma, sent to Supertools'], ['Step', 'Send the Corbetts their quote, in Spring orders']] as [string, string][],
  sections: [
    { h: 'The gist', p: "Nate, here is the spring order quote for the Corbetts. Pluma drafted it from your notes on Tuesday's store visit and the order list you keep for every new store." },
    { h: 'Two things to check', bullets: ['The rye loaves are priced by the case, the same as last year.', 'Deliveries can start the week of March 9.'] },
    { h: 'The work', p: 'Bread for all fourteen stores: the country sourdough, the rye and the sandwich loaves, delivered fresh every morning before opening.' },
  ],
};

export const APPROVAL = {
  title: 'Email the Corbetts their spring order quote',
  why: 'It goes out under your name, so nothing is sent until you approve these exact words.',
  to: 'Joan Corbett',
  subject: 'Your spring order, week of March 9',
  body: "Hi Joan,\n\nHere is your spring order quote. We'll deliver the country sourdough, the rye and the sandwich loaves to all fourteen stores, fresh every morning before opening. Deliveries can start the week of March 9.\n\nNate\nHollis Provisions",
};

export const COMPARE = {
  question: 'Which sourdough goes on the Corbett shelves?',
  options: [
    { title: 'Country sourdough', body: 'What they had last year, and it sells out first.', recommended: true },
    { title: 'Seeded sourdough', body: 'New to the Corbetts, and it keeps a day longer, but it costs more to make.' },
    { title: 'Let them choose', body: 'Both go in the quote, but a choice slows the yes.' },
  ],
};

/** A catch-up run's pick-one question: two person records that look like one human
 * ("Are these the same person?"). */
export const QUESTION = {
  title: 'Is Joan Corbett the same person as J. Corbett?',
  why: 'Same phone number on both records.',
  question: 'Is Joan Corbett the same person as J. Corbett?',
  options: [
    { title: 'Same person', body: 'Pluma joins the two records and keeps the first.' },
    { title: 'Different people', body: 'Pluma keeps both and never asks about this pair again.' },
  ],
};

export const RECOMMENDED = {
  overdue: 'Overdue since Wednesday, November 11',
  partOf: 'Spring orders',
  serves: 'Hollis Provisions',
  title: 'Nate sends the Corbetts their spring order quote, from the draft Pluma made',
  waiting: 'The Corbetts are waiting · Overdue · Quick',
  why: 'It is number 1 of 52. It moves Hollis Provisions\'s goal "Every new store stocked by March". The Corbetts are waiting for it. It was due November 11.',
  next: 'Nate picks the flour supplier for the spring orders',
  then: "Pluma builds next week's delivery schedule from the orders",
};

export const NOTIFICATION = { app: 'Supertools', title: 'Supertools', body: 'Your yes is needed: email the Corbetts their spring order quote.', when: 'now', icon: { bg: '#22324A', glyph: 'S', ink: '#F3EDE3' } };

export const CODEX_RECENTS = [
  { title: 'Fix the quote total rounding', project: 'hollis-workspace', unread: true },
  { title: 'Delivery schedule export', project: 'hollis-workspace' },
  { title: 'Holiday pie flyer copy', project: 'nate-workspace', unread: true },
];

/** The files a session made, as the right panel's Outputs lists them. */
export const OUTPUTS: { name: string; kind: 'doc' | 'image' }[] = [
  { name: 'spring-cleanup-quote.md', kind: 'doc' },
  { name: 'corbett-shelves-before.heic', kind: 'image' },
  { name: 'routes-week-of-march-9.md', kind: 'doc' },
];

/** A quieter turn, for a window waiting on Nate: a folded row, a reply with a named link. */
export const IDLE: Msg[] = [
  { kind: 'tool', text: 'Keeping watch on the quote’s review page' },
  { kind: 'reply', text: ['The watcher on the Corbetts’ quote ran its full hour with no notes, so I’ve set it again. The quote is still open for you on ', { link: 'the review page' }, ', with its one call unanswered.'] },
];

// The supersession object model's two Supertools screens (2026-11-26, plan Task 24), as the approved mockups drew them.
export const SUPERSESSION_PAGE = {
  kicker: 'Supersession · Wed 25 Nov · 44 min · archived',
  title: 'Spring order quote',
  facts: [
    ['Advanced', [{ link: 'Spring orders' }, ': 1 state line, 1 step done, 2 commits']],
    ['World', 'Hollis Provisions, 2 continents'],
    ['Tether', { link: 'with Priya, Tue 24 Nov' }],
    ['Harvestpoints', { link: '2 saves' }],
  ] as [string, Words][],
  harnessed: {
    line: '7 of your records, in 5 of 6 replies',
    rows: [
      ['3 replies', { link: "Joan Corbett's file" }],
      ['2 replies', { link: "Tuesday's store visit notes" }],
      ['2 replies', { link: 'Spring orders' }],
      ['1 reply', [{ link: "Last year's orders" }, ' and 3 more']],
    ] as [string, Words][],
  },
  superskills: [['1 run', [{ link: 'prep-a-quote' }, ', done with no correction']]] as [string, Words][],
  tokens: [['Billable', '1.84 million (in, out, cache writes)'], ['Cache reads', '9.2 million, not counted as billable']] as [string, Words][],
};

export const PROJECT_SESSIONS = {
  kicker: 'Superproject · Hollis Provisions · last 30 days',
  title: 'Spring orders',
  facts: [
    ['Advanced by', '9 supersessions, 2 people'],
    ['Touched only', '3 more, no evidence of progress'],
    ['Records', '38 harnessed, 12 different'],
    ['Tokens', '14.2 million billable · 1 session unknown'],
  ] as [string, Words][],
  sessions: [
    { when: 'Wed 25 Nov · Nate', evidence: 'state line, step done, 2 commits', tokens: '1.8M' },
    { when: 'Tue 24 Nov · Priya', evidence: '3 commits', tokens: '2.6M' },
    { when: 'Mon 23 Nov · Nate', evidence: 'state line', tokens: '0.9M' },
    { when: 'Fri 20 Nov · Nate', evidence: 'step done, 1 commit', tokens: '1.2M' },
  ],
  foot: 'and 5 more · a session that advanced two superprojects counts in both',
};

/** Today's Supertools home (the shared frame, 2026-11-29) with Nate's two worlds and his tools. */
export const SUPERTOOLS_HOME = {
  status: { host: 'Mac' as const, notTaken: 1, initials: 'NH', bellDot: true },
  worlds: {
    worlds: [
      { name: 'Nate’s world', seed: 7, count: 3, kind: 'own' as const },
      { name: 'Hollis Provisions', seed: 23, count: 5, kind: 'company' as const },
    ],
    projects: 9,
    waiting: 2,
  },
  tiles: [
    { id: 'awaiting-you', name: 'Awaiting you', status: '2 questions and a yes from Pluma.', count: 3 },
    { id: 'reviews', name: 'Reviews', status: '3 waiting on you. Newest:', strong: 'Corbetts spring order quote' },
    { id: 'catch-up', name: 'Catch-up', status: '1 waiting, 6 saved. Oldest Nov 27' },
    { id: 'route-sheets', icon: 'route', name: 'Route sheets', status: 'Monday’s deliveries, in the order the van drives them', yours: true },
    { id: 'people', name: 'People', status: 'Joan Corbett, Odette and 38 more' },
    { id: 'supersessions', name: 'Supersessions', status: '2 running now' },
    { id: 'superskills', name: 'Superskills', status: '12 in your suit' },
    { id: 'recurrents', name: 'Recurrents', status: 'The delivery schedule runs Monday at 6' },
  ],
};

/** Nate's Reviews list. */
export const SUPERTOOLS_REVIEWS = [
  { title: 'Spring order quote for the Corbetts', kind: 'Review', when: '10:23 AM', state: 'Opened' },
  { title: 'Holiday pie flyer, cut 2', kind: 'Review', when: '9:05 AM', state: 'Read, waiting for your answer' },
  { title: 'Weekly delivery schedule', kind: 'Skim', when: 'Yesterday', state: 'Opened' },
  { title: 'Flour supplier comparison', kind: 'Review', when: 'Yesterday', state: 'Opened' },
  { title: 'Oven repair estimate', kind: 'Skim', when: 'Friday', state: 'Read, waiting for your answer' },
  { title: 'Website services page', kind: 'Review', when: 'Friday', state: 'Opened' },
];

/** The supertools Nate keeps in his drawer. */
export const SUPERTOOLS_DRAWER = [
  { id: 'superprojects', name: 'Superprojects', status: '9 open' },
  { id: 'superways', name: 'Superways', status: '4 written down' },
  { id: 'library', name: 'Library', status: '212 documents' },
  { id: 'recurrents', name: 'Recurrents', status: '3 on a timer' },
  { id: 'edge-week', name: 'Your edge this week', status: '14 chores off your hands' },
  { id: 'supersuit-settings', name: 'Settings' },
];

// Where choices live (the 2026-11-30 superarchitecture): Nate's supersessions list with one waiting on him (out of
// order here, so a test proves the list sorts it first), a town's choices and the harbour's.
export const SUPERSESSIONS_LIST = {
  rows: [
    { id: 'a', title: 'Spring menu photos', meta: '40 min · Nate’s world', chips: '2 documents · 2 decisions' },
    { id: 'waiting', title: 'Launch page for Hollis Provisions', meta: '1 hr · Hollis Provisions', waiting: 1, chips: '3 commits · 1 decision' },
    { id: 'b', title: 'Supplier emails', meta: '25 min · Hollis Provisions', chips: '4 sends' },
  ],
};
export const HARBOUR_CHOICES = {
  title: 'The harbour',
  where: 'Choices that belong to no project',
  choices: [{ question: 'Keep the old supplier list?', asked: 'Asked yesterday' }, { question: 'Which calendar holds deliveries?', asked: 'Asked Monday' }],
};
export const TOWN_CHOICES = {
  title: 'Spring menu',
  where: 'Choices for this project',
  choices: [{ question: 'Print the menu on cream or white?', asked: 'Asked today' }],
};

/** The Running tab (Worlds, worlds/running.tsx) for Hollis Provisions: today's rows plus the proposed purpose block on
 *  three of them, and one scheduled session with no purpose written yet. */
export const RUNNING_TAB = {
  world: 'Hollis Provisions',
  checked: 'checked tonight at 9:25 PM',
  apps: [
    { id: 'order-board', name: 'Order board', owner: 'Nate Hollis', health: 'good' as const, last: 'Deployed 2 hours ago', purpose: 'The shared board where the bakery and the shop see each day\'s orders and deliveries.', serves: 'Spring menu', reach: 'Reaches people' as const },
  ],
  automations: [
    { id: 'morning-sweep', name: 'Morning order sweep', owner: 'Nate Hollis', health: 'good' as const, last: 'Ran today at 6:00 AM', purpose: 'Each morning, read the night\'s orders and draft the bake list for the first shift.', serves: 'Spring menu', reach: 'Writes privately' as const, review: 'Trial until Dec 19' },
    { id: 'supplier-check', name: 'Supplier price check', owner: 'Nate Hollis', health: 'unchecked' as const, last: 'No run yet this week', purpose: 'Compares the mill\'s new prices with last month\'s and drafts a note on what changed.', serves: 'Spring menu', reach: 'Writes privately' as const, review: 'Kept on Nov 21' },
  ],
  scheduled: [
    { id: 'weekly-books', name: 'Weekly books', owner: 'Nate Hollis', health: 'good' as const, last: 'Every 7 days', mac: 'Only on one Mac', missing: true },
  ],
};

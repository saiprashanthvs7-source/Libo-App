import type { AmbienceName, PawImageName } from '@/constants/assets';

export type PawId =
  | 'yo'
  | 'boop'
  | 'peekaboo'
  | 'high-five'
  | 'fist-bump'
  | 'love'
  | 'double-tap'
  | 'night-owl'
  | 'early-bird'
  | 'thumbs-up'
  | 'hello'
  | 'biscuits'
  | 'story-snack'
  | 'purrsistent'
  | 'feelings-detective'
  | 'zoomies'
  | 'pat-pat'
  | 'slow-blink'
  | 'comeback-cat'
  | 'cozy-cup'
  | 'bookworm'
  | 'perfect-ten'
  | 'nap-time'
  | 'library-cat'
  | 'fortnight-floof'
  | 'zen-whiskers'
  | 'moon-paw'
  | 'tiny-crown'
  | 'grand-meowster'
  | 'mic-drop';

/** Everything the rules need, gathered from the stores. */
export type ProgressSnapshot = {
  notesWritten: number;
  kindNotes: number;
  storiesSaved: number;
  storiesFinished: number;
  meTimeSessions: number;
  bestMeTimeSeconds: number;
  /** All Me time, in whole minutes. */
  meTimeMinutes: number;
  streak: number;
  voiceNotes: number;
  lowToCalm: number;
  moodCheckIns: number;
  /** Notes written from 10 PM to 4 AM, and from 5 to 9 AM. */
  nightNotes: number;
  morningNotes: number;
  /** Most notes written on one day. */
  mostNotesInADay: number;
  /** Days with a note, a story and Me time. */
  fullDays: number;
  /** Times she came back after missing a day. */
  comebacks: number;
};

export type PawAction = 'write' | 'story' | 'metime' | 'mood' | 'voice';

/** How far along the ladder a paw sits: first days, first week, habit, devotion. */
export type PawTier = 1 | 2 | 3 | 4;

export type PawDef = {
  id: PawId;
  name: string;
  image: PawImageName;
  tier: PawTier;
  /** Who she is becoming. Shown on the unlock screen. */
  identity: string;
  /** What earns it. */
  rule: string;
  /** The gift that comes with it. */
  gift: string;
  giftIcon:
    | 'image'
    | 'tape'
    | 'heart'
    | 'music'
    | 'sun'
    | 'scissors'
    | 'book'
    | 'mic'
    | 'chat'
    | 'crown'
    | 'star'
    | 'moon';
  /** Me time sound unlocked for free users when earned. */
  unlocksSound?: AmbienceName;
  action: PawAction;
  actionLabel: string;
  /** Progress toward the paw: [have, need]. */
  progress: (p: ProgressSnapshot) => [number, number];
  /** Locked-screen line that names the gap. */
  lockedLine: (p: ProgressSnapshot) => string;
  available?: boolean;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const cap = (have: number, need: number): [number, number] => [Math.min(have, need), need];
const left = (have: number, need: number) => Math.max(0, need - have);

/**
 * Thirty paws on a gentle ladder, easiest first. Tier 1 comes in the first sessions
 * (a note, a mood, a minute of Me time, a story), tier 2 in the first week, tier 3 as
 * a habit forms, tier 4 for the devoted. Order here is the order on the paws wall.
 */
export const PAWS: PawDef[] = [
  // ── Tier 1: the first day or two ──
  {
    id: 'yo',
    name: 'Yo!',
    image: 'yo',
    tier: 1,
    identity: 'You took the first step.',
    rule: 'Your very first note',
    gift: 'Kraft paper wall tape',
    giftIcon: 'tape',
    action: 'write',
    actionLabel: 'Write my first note',
    progress: (p) => cap(p.notesWritten, 1),
    lockedLine: () => 'Your wall is waiting for line one.',
  },
  {
    id: 'boop',
    name: 'Boop',
    image: 'boop',
    tier: 1,
    identity: 'You noticed how you feel.',
    rule: 'Check in with your mood once',
    gift: 'Boop sticker',
    giftIcon: 'heart',
    action: 'mood',
    actionLabel: 'Log how I feel',
    progress: (p) => cap(p.moodCheckIns, 1),
    lockedLine: () => 'One tap on how you feel right now.',
  },
  {
    id: 'peekaboo',
    name: 'Peekaboo',
    image: 'peekaboo',
    tier: 1,
    identity: 'You peeked at a quiet minute.',
    rule: 'One minute of Me time',
    gift: 'Peekaboo sticker',
    giftIcon: 'image',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => cap(p.meTimeSessions, 1),
    lockedLine: () => 'Just one quiet minute with Libo.',
  },
  {
    id: 'high-five',
    name: 'High-five',
    image: 'highFive',
    tier: 1,
    identity: 'You finish what you start.',
    rule: 'Read a whole story',
    gift: 'High-five sticker',
    giftIcon: 'image',
    action: 'story',
    actionLabel: 'Read a story',
    progress: (p) => cap(p.storiesFinished, 1),
    lockedLine: () => 'One story, start to finish. About two minutes.',
  },
  {
    id: 'fist-bump',
    name: 'Fist bump',
    image: 'fistBump',
    tier: 1,
    identity: 'You know what helps you.',
    rule: 'Save a story you liked',
    gift: 'Story bookmark',
    giftIcon: 'book',
    action: 'story',
    actionLabel: 'Find a story to keep',
    progress: (p) => cap(p.storiesSaved, 1),
    lockedLine: () => 'Tap Save on a story that spoke to you.',
  },
  {
    id: 'love',
    name: 'Love',
    image: 'love',
    tier: 1,
    identity: 'You’re learning to be kind to you.',
    rule: 'A kind note to yourself',
    gift: 'Heart stamp for notes',
    giftIcon: 'heart',
    action: 'write',
    actionLabel: 'Write something kind',
    progress: (p) => cap(p.kindNotes, 1),
    lockedLine: () => 'Say one kind thing to yourself.',
  },
  // ── Tier 2: the first week ──
  {
    id: 'double-tap',
    name: 'Double tap',
    image: 'doubleTap',
    tier: 2,
    identity: 'You came back the same day.',
    rule: 'Two notes in one day',
    gift: 'Double-tap sticker',
    giftIcon: 'image',
    action: 'write',
    actionLabel: 'Write another note',
    progress: (p) => cap(p.mostNotesInADay, 2),
    lockedLine: () => 'Morning thought, evening thought. Two in a day.',
  },
  {
    id: 'night-owl',
    name: 'Night owl',
    image: 'nightOwl',
    tier: 2,
    identity: 'You gave the night somewhere to go.',
    rule: 'A note after 10 PM',
    gift: 'Night crickets sound',
    giftIcon: 'moon',
    unlocksSound: 'nightCrickets',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => cap(p.nightNotes, 1),
    lockedLine: () => 'When the house goes quiet, write one line.',
  },
  {
    id: 'early-bird',
    name: 'Early bird',
    image: 'earlyBird',
    tier: 2,
    identity: 'You set the tone before the day did.',
    rule: 'A note before 9 AM',
    gift: 'Sunrise wall frame',
    giftIcon: 'sun',
    action: 'write',
    actionLabel: 'Write a morning note',
    progress: (p) => cap(p.morningNotes, 1),
    lockedLine: () => 'One line before the day gets loud.',
  },
  {
    id: 'thumbs-up',
    name: 'Thumbs up',
    image: 'thumbsUp',
    tier: 2,
    identity: 'You made time for yourself.',
    rule: '5 full minutes of Me time',
    gift: 'Warm pads sound',
    giftIcon: 'music',
    unlocksSound: 'warmPads',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => cap(p.bestMeTimeSeconds, 300),
    lockedLine: (p) =>
      p.bestMeTimeSeconds > 0
        ? `Your best so far is ${Math.floor(p.bestMeTimeSeconds / 60)}:${String(p.bestMeTimeSeconds % 60).padStart(2, '0')}. Go for 5.`
        : 'Five quiet minutes, just you and Libo.',
  },
  {
    id: 'hello',
    name: 'Hello',
    image: 'hello',
    tier: 2,
    identity: 'You keep coming back.',
    rule: '3 nights in a row',
    gift: 'Libo’s morning wave',
    giftIcon: 'sun',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => cap(p.streak, 3),
    lockedLine: (p) =>
      p.streak === 2
        ? 'Tonight makes it three in a row.'
        : `${plural(left(p.streak, 3), 'more night', 'more nights')} in a row.`,
  },
  {
    id: 'biscuits',
    name: 'Biscuit maker',
    image: 'biscuits',
    tier: 2,
    identity: 'You know how to get cosy.',
    rule: '3 Me time sessions',
    gift: 'Guitar lullaby sound',
    giftIcon: 'music',
    unlocksSound: 'guitarLullaby',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => cap(p.meTimeSessions, 3),
    lockedLine: (p) =>
      `${plural(left(p.meTimeSessions, 3), 'more session', 'more sessions')} to knead.`,
  },
  {
    id: 'story-snack',
    name: 'Story snack',
    image: 'storySnack',
    tier: 2,
    identity: 'Small reads, big ideas.',
    rule: '3 stories read',
    gift: 'Cookie corner sticker',
    giftIcon: 'book',
    action: 'story',
    actionLabel: 'Read a story',
    progress: (p) => cap(p.storiesFinished, 3),
    lockedLine: (p) => `${plural(left(p.storiesFinished, 3), 'story', 'stories')} away.`,
  },
  // ── Tier 3: a habit forming ──
  {
    id: 'purrsistent',
    name: 'Purr-sistent',
    image: 'purrsistent',
    tier: 3,
    identity: 'You keep showing up on the page.',
    rule: '5 notes written',
    gift: 'Pencil doodle stamp',
    giftIcon: 'tape',
    action: 'write',
    actionLabel: 'Write a note',
    progress: (p) => cap(p.notesWritten, 5),
    lockedLine: (p) => `${plural(left(p.notesWritten, 5), 'note', 'notes')} to go.`,
  },
  {
    id: 'feelings-detective',
    name: 'Feelings detective',
    image: 'feelingsDetective',
    tier: 3,
    identity: 'You’re learning your own weather.',
    rule: '5 mood check-ins',
    gift: 'Mood stamp set',
    giftIcon: 'heart',
    action: 'mood',
    actionLabel: 'Log how I feel',
    progress: (p) => cap(p.moodCheckIns, 5),
    lockedLine: (p) => `${plural(left(p.moodCheckIns, 5), 'more check-in', 'more check-ins')}.`,
  },
  {
    id: 'zoomies',
    name: 'Zoomies',
    image: 'zoomies',
    tier: 3,
    identity: 'You looked after all of you today.',
    rule: 'A note, a story and Me time in one day',
    gift: 'Zoomies sticker',
    giftIcon: 'star',
    action: 'write',
    actionLabel: 'Start with a note',
    progress: (p) => cap(p.fullDays, 1),
    lockedLine: () => 'Write, read and sit with Libo, all on one day.',
  },
  {
    id: 'pat-pat',
    name: 'Pat pat',
    image: 'patPat',
    tier: 3,
    identity: 'You can calm yourself down.',
    rule: 'Low to calm in one night',
    gift: 'A note from Libo',
    giftIcon: 'chat',
    action: 'mood',
    actionLabel: 'Log how I feel',
    progress: (p) => cap(p.lowToCalm, 1),
    lockedLine: () => 'Feeling low? Write it out, then check in again later.',
  },
  {
    id: 'slow-blink',
    name: 'Slow blink',
    image: 'slowBlink',
    tier: 3,
    identity: 'You trust the quiet now.',
    rule: '15 minutes of Me time in total',
    gift: 'Forest morning sound',
    giftIcon: 'music',
    unlocksSound: 'forestMorning',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => cap(p.meTimeMinutes, 15),
    lockedLine: (p) => `${plural(left(p.meTimeMinutes, 15), 'minute', 'minutes')} of quiet to go.`,
  },
  {
    id: 'comeback-cat',
    name: 'Comeback cat',
    image: 'comebackCat',
    tier: 3,
    identity: 'Missing a day didn’t stop you.',
    rule: 'Come back after a missed day',
    gift: 'Boomerang sticker',
    giftIcon: 'star',
    action: 'write',
    actionLabel: 'Write a note',
    progress: (p) => cap(p.comebacks, 1),
    lockedLine: () => 'If you ever miss a day, coming back earns this.',
  },
  {
    id: 'cozy-cup',
    name: 'Cozy cup',
    image: 'cozyCup',
    tier: 3,
    identity: 'You’re someone who shows up.',
    rule: '7 nights in a row',
    gift: 'Night lo-fi sound',
    giftIcon: 'music',
    unlocksSound: 'nightLofi',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => cap(p.streak, 7),
    lockedLine: (p) => `${plural(left(p.streak, 7), 'more night', 'more nights')} and it’s yours.`,
  },
  {
    id: 'bookworm',
    name: 'Bookworm',
    image: 'bookworm',
    tier: 3,
    identity: 'Your mind stays curious.',
    rule: '5 stories read',
    gift: 'A new story shelf',
    giftIcon: 'book',
    action: 'story',
    actionLabel: 'Read a story',
    progress: (p) => cap(p.storiesFinished, 5),
    lockedLine: (p) => `${plural(left(p.storiesFinished, 5), 'story', 'stories')} away.`,
  },
  // ── Tier 4: devotion ──
  {
    id: 'perfect-ten',
    name: 'Purr-fect ten',
    image: 'perfectTen',
    tier: 4,
    identity: 'Ten honest notes. That’s rare.',
    rule: '10 notes written',
    gift: 'Gold medal wall pin',
    giftIcon: 'star',
    action: 'write',
    actionLabel: 'Write a note',
    progress: (p) => cap(p.notesWritten, 10),
    lockedLine: (p) => `${plural(left(p.notesWritten, 10), 'note', 'notes')} to ten.`,
  },
  {
    id: 'nap-time',
    name: 'Nap time',
    image: 'napTime',
    tier: 4,
    identity: 'You know how to rest.',
    rule: '10 Me time sessions',
    gift: 'Cat purr sound',
    giftIcon: 'music',
    unlocksSound: 'catPurr',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => cap(p.meTimeSessions, 10),
    lockedLine: (p) =>
      `${plural(left(p.meTimeSessions, 10), 'more quiet session', 'more quiet sessions')}.`,
  },
  {
    id: 'library-cat',
    name: 'Library cat',
    image: 'libraryCat',
    tier: 4,
    identity: 'You collect wisdom on purpose.',
    rule: '10 stories read',
    gift: 'Library shelf frame',
    giftIcon: 'book',
    action: 'story',
    actionLabel: 'Read a story',
    progress: (p) => cap(p.storiesFinished, 10),
    lockedLine: (p) => `${plural(left(p.storiesFinished, 10), 'story', 'stories')} to the library.`,
  },
  {
    id: 'fortnight-floof',
    name: 'Fortnight floof',
    image: 'fortnightFloof',
    tier: 4,
    identity: 'Two weeks of choosing you.',
    rule: '14 nights in a row',
    gift: 'Fluffy wall frame',
    giftIcon: 'star',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => cap(p.streak, 14),
    lockedLine: (p) => `${plural(left(p.streak, 14), 'more night', 'more nights')} in a row.`,
  },
  {
    id: 'zen-whiskers',
    name: 'Zen whiskers',
    image: 'zenWhiskers',
    tier: 4,
    identity: 'Stillness is a skill. You have it.',
    rule: '60 minutes of Me time in total',
    gift: 'Singing bowls sound',
    giftIcon: 'music',
    unlocksSound: 'singingBowls',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => cap(p.meTimeMinutes, 60),
    lockedLine: (p) => `${plural(left(p.meTimeMinutes, 60), 'minute', 'minutes')} of quiet to go.`,
  },
  {
    id: 'moon-paw',
    name: 'Moon paw',
    image: 'moonPaw',
    tier: 4,
    identity: 'Three weeks. The moon noticed.',
    rule: '21 nights in a row',
    gift: 'Full moon wall frame',
    giftIcon: 'moon',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => cap(p.streak, 21),
    lockedLine: (p) => `${plural(left(p.streak, 21), 'more night', 'more nights')} in a row.`,
  },
  {
    id: 'tiny-crown',
    name: 'Tiny crown',
    image: 'tinyCrown',
    tier: 4,
    identity: 'You built a real habit.',
    rule: '30 notes written',
    gift: 'Gold crown wall frame',
    giftIcon: 'crown',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => cap(p.notesWritten, 30),
    lockedLine: (p) => `${plural(left(p.notesWritten, 30), 'note', 'notes')} to the crown.`,
  },
  {
    id: 'grand-meowster',
    name: 'Grand meowster',
    image: 'grandMeowster',
    tier: 4,
    identity: 'Fifty notes. You know yourself now.',
    rule: '50 notes written',
    gift: 'Golden paw trophy',
    giftIcon: 'crown',
    action: 'write',
    actionLabel: 'Write a note',
    progress: (p) => cap(p.notesWritten, 50),
    lockedLine: (p) => `${plural(left(p.notesWritten, 50), 'note', 'notes')} to the trophy.`,
  },
  {
    id: 'mic-drop',
    name: 'Mic drop',
    image: 'micDrop',
    tier: 4,
    identity: 'You found your voice.',
    rule: 'Your first voice note',
    gift: 'Mic drop sticker',
    giftIcon: 'mic',
    action: 'voice',
    actionLabel: 'Coming soon',
    progress: (p) => cap(p.voiceNotes, 1),
    lockedLine: () => 'Voice notes are coming to Libo soon.',
    available: false,
  },
];

export const PAW_BY_ID = Object.fromEntries(PAWS.map((p) => [p.id, p])) as Record<PawId, PawDef>;

export const isEarned = (paw: PawDef, p: ProgressSnapshot) => {
  const [have, need] = paw.progress(p);
  return paw.available !== false && have >= need;
};

/** Paws whose rule is met but that the user doesn't have yet. */
export function newlyEarned(p: ProgressSnapshot, owned: PawId[]): PawId[] {
  return PAWS.filter((paw) => !owned.includes(paw.id) && isEarned(paw, p)).map((paw) => paw.id);
}

/** The locked paw closest to being earned (by fraction), for "Next paw" cards. */
export function nextPaw(p: ProgressSnapshot, owned: PawId[]): PawDef | null {
  const candidates = PAWS.filter((paw) => paw.available !== false && !owned.includes(paw.id));
  if (candidates.length === 0) return null;
  return (
    [...candidates].sort((a, b) => {
      const [ha, na] = a.progress(p);
      const [hb, nb] = b.progress(p);
      const fa = ha / na;
      const fb = hb / nb;
      if (fb !== fa) return fb - fa;
      return na - nb;
    })[0] ?? null
  );
}

const KIND_WORDS = [
  'proud',
  'grateful',
  'thankful',
  'kind to myself',
  'i did well',
  'i did it',
  'handled',
  'better than i thought',
  'i deserve',
  'i’m enough',
  "i'm enough",
  'i am enough',
  'forgive myself',
  'gentle with myself',
  'good job',
  'happy with myself',
];

/** A light heuristic for the Love paw: the note speaks kindly about the writer. */
export function isKindNote(text: string): boolean {
  const t = text.toLowerCase();
  return KIND_WORDS.some((w) => t.includes(w));
}

import type { AmbienceName, PawImageName } from '@/constants/assets';

export type PawId =
  | 'high-five'
  | 'yo'
  | 'love'
  | 'thumbs-up'
  | 'hello'
  | 'fist-bump'
  | 'cozy-cup'
  | 'bookworm'
  | 'mic-drop'
  | 'nap-time'
  | 'pat-pat'
  | 'tiny-crown';

/** Everything the rules need, gathered from the stores. */
export type ProgressSnapshot = {
  notesWritten: number;
  kindNotes: number;
  storiesSaved: number;
  storiesFinished: number;
  meTimeSessions: number;
  bestMeTimeSeconds: number;
  streak: number;
  voiceNotes: number;
  lowToCalm: number;
};

export type PawAction = 'write' | 'story' | 'metime' | 'mood' | 'voice';

export type PawDef = {
  id: PawId;
  name: string;
  image: PawImageName;
  /** Who she is becoming. Shown on the unlock screen. */
  identity: string;
  /** What earns it. */
  rule: string;
  /** The gift that comes with it. */
  gift: string;
  giftIcon:
    'image' | 'tape' | 'heart' | 'music' | 'sun' | 'scissors' | 'book' | 'mic' | 'chat' | 'crown';
  /** Ambience unlocked for free users when earned. */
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

export const PAWS: PawDef[] = [
  {
    id: 'yo',
    name: 'Yo!',
    image: 'yo',
    identity: 'You took the first step.',
    rule: 'Your very first note',
    gift: 'Kraft paper wall tape',
    giftIcon: 'tape',
    action: 'write',
    actionLabel: 'Write my first note',
    progress: (p) => [Math.min(p.notesWritten, 1), 1],
    lockedLine: () => 'Your wall is waiting for line one.',
  },
  {
    id: 'high-five',
    name: 'High-five',
    image: 'highFive',
    identity: 'You finish what you start.',
    rule: 'Read a whole story',
    gift: 'High-five sticker',
    giftIcon: 'image',
    action: 'story',
    actionLabel: 'Read a story',
    progress: (p) => [Math.min(p.storiesFinished, 1), 1],
    lockedLine: () => 'One story, start to finish. About two minutes.',
  },
  {
    id: 'love',
    name: 'Love',
    image: 'love',
    identity: 'You’re learning to be kind to you.',
    rule: 'A kind note to yourself',
    gift: 'Heart stamp for notes',
    giftIcon: 'heart',
    action: 'write',
    actionLabel: 'Write something kind',
    progress: (p) => [Math.min(p.kindNotes, 1), 1],
    lockedLine: () => 'Say one kind thing to yourself.',
  },
  {
    id: 'thumbs-up',
    name: 'Thumbs up',
    image: 'thumbsUp',
    identity: 'You made time for yourself.',
    rule: '5 full minutes of Me time',
    gift: 'Soft piano sound',
    giftIcon: 'music',
    unlocksSound: 'softPiano',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => [Math.min(p.bestMeTimeSeconds, 300), 300],
    lockedLine: (p) =>
      p.bestMeTimeSeconds > 0
        ? `Your best so far is ${Math.floor(p.bestMeTimeSeconds / 60)}:${String(p.bestMeTimeSeconds % 60).padStart(2, '0')}. Go for 5.`
        : 'Five quiet minutes, just you and Libo.',
  },
  {
    id: 'hello',
    name: 'Hello',
    image: 'hello',
    identity: 'You keep coming back.',
    rule: '3 nights in a row',
    gift: 'Libo’s morning wave',
    giftIcon: 'sun',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => [Math.min(p.streak, 3), 3],
    lockedLine: (p) =>
      p.streak === 2
        ? 'Tonight makes it three in a row.'
        : `${plural(3 - Math.min(p.streak, 3), 'more night', 'more nights')} in a row.`,
  },
  {
    id: 'fist-bump',
    name: 'Fist bump',
    image: 'fistBump',
    identity: 'You know what helps you.',
    rule: 'Save a story you liked',
    gift: 'Forest morning sound',
    giftIcon: 'music',
    unlocksSound: 'forestMorning',
    action: 'story',
    actionLabel: 'Find a story to keep',
    progress: (p) => [Math.min(p.storiesSaved, 1), 1],
    lockedLine: () => 'Tap Save on a story that spoke to you.',
  },
  {
    id: 'cozy-cup',
    name: 'Cozy cup',
    image: 'cozyCup',
    identity: 'You’re someone who shows up.',
    rule: '7 nights in a row',
    gift: 'Kettle & rain sound',
    giftIcon: 'music',
    unlocksSound: 'kettleAndRain',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => [Math.min(p.streak, 7), 7],
    lockedLine: (p) =>
      `${plural(7 - Math.min(p.streak, 7), 'more night', 'more nights')} and it’s yours.`,
  },
  {
    id: 'bookworm',
    name: 'Bookworm',
    image: 'bookworm',
    identity: 'Your mind stays curious.',
    rule: '5 stories read',
    gift: 'A new story shelf',
    giftIcon: 'book',
    action: 'story',
    actionLabel: 'Read a story',
    progress: (p) => [Math.min(p.storiesFinished, 5), 5],
    lockedLine: (p) => `${plural(5 - Math.min(p.storiesFinished, 5), 'story', 'stories')} away.`,
  },
  {
    id: 'mic-drop',
    name: 'Mic drop',
    image: 'micDrop',
    identity: 'You found your voice.',
    rule: 'Your first voice note',
    gift: 'Mic drop sticker',
    giftIcon: 'mic',
    action: 'voice',
    actionLabel: 'Coming soon',
    progress: (p) => [Math.min(p.voiceNotes, 1), 1],
    lockedLine: () => 'Voice notes are coming to Libo soon.',
    available: false,
  },
  {
    id: 'nap-time',
    name: 'Nap time',
    image: 'napTime',
    identity: 'You know how to rest.',
    rule: '10 Me time sessions',
    gift: 'Cat purr sound',
    giftIcon: 'music',
    unlocksSound: 'catPurr',
    action: 'metime',
    actionLabel: 'Start Me time',
    progress: (p) => [Math.min(p.meTimeSessions, 10), 10],
    lockedLine: (p) =>
      `${plural(10 - Math.min(p.meTimeSessions, 10), 'more quiet session', 'more quiet sessions')}.`,
  },
  {
    id: 'pat-pat',
    name: 'Pat pat',
    image: 'patPat',
    identity: 'You can calm yourself down.',
    rule: 'Low to calm in one night',
    gift: 'A note from Libo',
    giftIcon: 'chat',
    action: 'mood',
    actionLabel: 'Log how I feel',
    progress: (p) => [Math.min(p.lowToCalm, 1), 1],
    lockedLine: () => 'Feeling low? Write it out, then check in again later.',
  },
  {
    id: 'tiny-crown',
    name: 'Tiny crown',
    image: 'tinyCrown',
    identity: 'You built a real habit.',
    rule: '30 notes written',
    gift: 'Gold crown wall frame',
    giftIcon: 'crown',
    action: 'write',
    actionLabel: 'Write tonight’s note',
    progress: (p) => [Math.min(p.notesWritten, 30), 30],
    lockedLine: (p) =>
      `${plural(30 - Math.min(p.notesWritten, 30), 'note', 'notes')} to the crown.`,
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

import type { Mood } from './mood';

/**
 * Libo's backup replies, written into the app. Used when there's no internet,
 * personal replies are off, today's allowance is used, or the AI is down.
 * Each reply is an opener for the mood plus a closer; recent ones aren't repeated.
 */
const OPENERS: Record<Mood, string[]> = {
  calm: [
    'There’s a steadiness in how you wrote this.',
    'This reads like a quiet breath out.',
    'Calm days deserve a place on the wall too.',
    'I like the slow pace of this one.',
  ],
  good: [
    'It’s good to see a lighter day on your wall.',
    'Look at you. I’m keeping this one safe.',
    'A good day, written down so you can find it again.',
    'This one made my tail flick. In a good way.',
  ],
  low: [
    'Low days count too. You still showed up.',
    'Thank you for writing it down. Heavy days matter.',
    'It sounds like today asked a lot of you.',
    'You don’t have to fix this tonight. Writing it was enough.',
  ],
  anxious: [
    'That’s a lot to carry, and naming it is the hard part.',
    'Worry gets smaller once it’s on paper instead of in your head.',
    'Your mind has been busy. Let the page hold some of it.',
    'You noticed what’s pulling at you. That’s a real start.',
  ],
  angry: [
    'Anger usually means something mattered. That’s fair.',
    'That sounds frustrating. Letting it out here was a good move.',
    'You’re allowed to be annoyed. The page can take it.',
    'Better here than bottled up. I’m listening.',
  ],
  tired: [
    'Tired is a real feeling, not a weakness.',
    'Rest is allowed. I’ll be here tomorrow.',
    'Sounds like a long one. Be gentle with yourself tonight.',
    'Even tired, you wrote something. That counts.',
  ],
};

const CLOSERS = [
  'You put it into words. That already makes it a little lighter.',
  'One line was enough. The rest can wait until tomorrow.',
  'I’ll keep this safe on your wall. Only you and me.',
  'It’s hung on your wall now, right where you can find it.',
  'Same time tomorrow? I’ll keep your spot warm.',
];

/** Picks a reply for the mood, avoiding the texts in `recent` when possible. */
export function offlineReply(mood: Mood | null, seed: number, recent: string[] = []): string {
  const openers = OPENERS[mood ?? 'calm'];
  const options: string[] = [];
  openers.forEach((o, i) => {
    const c = CLOSERS[(seed + i) % CLOSERS.length];
    options.push(`${o} ${c}`);
  });
  const fresh = options.filter((t) => !recent.includes(t));
  const pool = fresh.length ? fresh : options;
  return pool[seed % pool.length] ?? options[0]!;
}

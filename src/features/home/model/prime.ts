import type { Draft } from '@/features/journal/store';
import type { PausedSession } from '@/features/metime/store';
import type { PawDef, PawId } from '@/features/rewards/model/paws';
import type { DayPart } from '@/lib/date';

/** The one card Home shows (the "one-card rule" from the open-time flows). */
export type Prime =
  | { kind: 'first-note' }
  | { kind: 'paw-ready'; pawId: PawId }
  | { kind: 'draft'; draft: Draft }
  | { kind: 'metime-paused'; paused: PausedSession }
  | { kind: 'wind-down' }
  | { kind: 'reward'; paw: PawDef; have: number; need: number }
  | { kind: 'story'; storyId: string }
  | { kind: 'metime' }
  | { kind: 'done' };

export type PrimeInput = {
  notesCount: number;
  noteToday: boolean;
  storyToday: boolean;
  meTimeToday: boolean;
  pendingPaw: PawId | null;
  draft: Draft | null;
  pausedToday: PausedSession | null;
  dayPart: DayPart;
  nextPaw: { paw: PawDef; have: number; need: number } | null;
  /** Story Libo picked from today's note. */
  todayStoryId: string | null;
};

/** Priority order follows the Figma open-time cases F1–F13. */
export function selectPrime(i: PrimeInput): Prime {
  if (i.pendingPaw) return { kind: 'paw-ready', pawId: i.pendingPaw };
  if (i.draft) return { kind: 'draft', draft: i.draft };
  if (i.pausedToday) return { kind: 'metime-paused', paused: i.pausedToday };
  if (i.notesCount === 0) return { kind: 'first-note' };
  if (!i.noteToday) {
    if (i.dayPart === 'late') return { kind: 'wind-down' };
    if (i.nextPaw) return { kind: 'reward', ...i.nextPaw };
    return { kind: 'first-note' };
  }
  if (!i.storyToday && i.todayStoryId) return { kind: 'story', storyId: i.todayStoryId };
  if (!i.meTimeToday) return { kind: 'metime' };
  return { kind: 'done' };
}

/** Headline and subline above the card. */
export function primeHeadline(
  p: Prime,
  ctx: { name: string; streak: number; dayPart: DayPart },
): { title: string; sub: string } {
  const name = ctx.name || 'friend';
  const keep =
    ctx.streak > 0 ? `One line keeps Day ${ctx.streak + 1} lit.` : 'One line is enough to start.';
  switch (p.kind) {
    case 'first-note':
      return { title: 'Your wall is waiting.', sub: 'One line is enough to start.' };
    case 'paw-ready':
      return { title: `Hi ${name}, someone is waiting`, sub: 'You earned something.' };
    case 'draft':
      return { title: `Hi ${name}, your note is waiting`, sub: 'Saved as you typed.' };
    case 'metime-paused':
      return { title: `Hi ${name}, your quiet room is open`, sub: 'Pick up where you left off.' };
    case 'wind-down':
      return { title: `Late one, ${name}?`, sub: 'Libo stays quiet after 11 PM.' };
    case 'reward':
      return { title: `Hi ${name}, today is still blank`, sub: keep };
    case 'story':
      return {
        title: `Nice, ${name}. Today is on your wall.`,
        sub: 'Libo picked a read from your note.',
      };
    case 'metime':
      return { title: `One more for you, ${name}`, sub: 'Note ✓  Story ✓  Just you left.' };
    case 'done':
      return { title: 'That’s today, done.', sub: 'Note ✓  Story ✓  Me time ✓' };
  }
}

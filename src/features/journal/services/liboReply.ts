import type { OnboardingAnswers } from '@/features/onboarding/model/types';
import type { Story } from '@/features/stories/model/catalog';
import { pickStoryForNote } from '@/features/stories/services/pickStories';

import type { Mood } from '../model/mood';
import type { Note } from '../store';

const OPENERS: Record<Mood, string> = {
  calm: 'There’s a steadiness in how you wrote this.',
  good: 'It’s good to see a lighter day on your wall.',
  low: 'Low days count too. You still showed up.',
  anxious: 'That’s a lot to carry, and naming it is the hard part.',
  angry: 'Anger usually means something mattered. That’s fair.',
  tired: 'Tired is a real feeling, not a weakness.',
};

const CLOSERS = [
  'You put it into words. That already makes it a little lighter.',
  'One line was enough. The rest can wait until tomorrow.',
  'I’ll keep this safe on your wall. Only you and me.',
];

/**
 * Phase 1: Libo's reply is written on the device from the mood and the note,
 * so onboarding works offline and costs nothing. Phase 2 swaps this for the
 * `libo-reply` Edge Function (safety check → LLM → story match) with the same signature.
 */
export async function generateLiboReply(
  note: Note,
  answers: OnboardingAnswers,
  opts: { recentStoryIds?: string[] } = {},
): Promise<{ text: string; story: Story }> {
  const mood = note.mood ?? 'calm';
  const firstLine = note.title || note.body.split(/[.!?\n]/)[0]?.trim() || '';
  const echo =
    firstLine.length > 3 && firstLine.length < 60
      ? ` “${firstLine}” sounds like it’s sitting with you.`
      : '';
  const closer = CLOSERS[note.body.length % CLOSERS.length] ?? CLOSERS[0];
  const text = `${OPENERS[mood]}${echo} ${closer}`;

  const story = pickStoryForNote(`${note.title} ${note.body}`, answers, {
    mood,
    recent: opts.recentStoryIds,
  });
  // A short pause feels like Libo is reading; the real API will take a similar time.
  await new Promise((r) => setTimeout(r, 1600));
  return { text, story };
}

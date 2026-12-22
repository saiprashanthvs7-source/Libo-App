import type { OnboardingAnswers } from '@/features/onboarding/model/types';
import type { Mood } from '@/features/journal/model/mood';

import { STORIES, type Story, type StoryTag } from '../model/catalog';

const WEIGHTS = {
  topic: 3,
  loudest: 3,
  coping: 3,
  reason: 2,
  mood: 4,
  heavy: 1,
};

/**
 * Picks `count` stories that fit what the user told Libo during onboarding
 * (and the mood of their first note, if any). Deterministic: the same answers
 * always give the same five, in the same order, so the home screen is stable.
 */
export function pickStories(
  answers: OnboardingAnswers,
  opts: { mood?: Mood | null; count?: number } = {},
): Story[] {
  const { mood = null, count = 5 } = opts;
  const topics = answers.topics.includes('everything') ? [] : answers.topics;

  const score = (story: Story) => {
    let s = 0;
    for (const tag of story.tags) {
      if (topics.includes(tag as never)) s += WEIGHTS.topic;
      else if (tag === `loudest:${answers.loudest}`) s += WEIGHTS.loudest;
      else if (tag === `coping:${answers.coping}`) s += WEIGHTS.coping;
      else if (tag === `reason:${answers.reason}`) s += WEIGHTS.reason;
      else if (mood && tag === (`mood:${mood}` as StoryTag)) s += WEIGHTS.mood;
      else if (tag === 'heavy' && answers.heaviness >= 7) s += WEIGHTS.heavy;
    }
    return s;
  };

  const ranked = STORIES.map((story, index) => ({ story, index, s: score(story) })).sort(
    (a, b) => b.s - a.s || a.index - b.index,
  );

  // Keep variety: no more than two stories with the same shape in a row.
  const picked: Story[] = [];
  for (const { story } of ranked) {
    if (picked.length === count) break;
    const last2 = picked.slice(-2);
    if (last2.length === 2 && last2.every((p) => p.shape === story.shape)) continue;
    picked.push(story);
  }
  for (const { story } of ranked) {
    if (picked.length === count) break;
    if (!picked.includes(story)) picked.push(story);
  }
  return picked;
}

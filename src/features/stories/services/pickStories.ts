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

/** Words in a note that point straight at one story. First match wins. */
const NOTE_KEYWORDS: { words: string[]; storyId: string }[] = [
  { words: ['sleep', 'insomnia', 'awake', 'night', '3am', '2am'], storyId: 'loud-at-night' },
  {
    words: ['exam', 'viva', 'test', 'study', 'studies', 'assignment', 'semester'],
    storyId: 'exam-brain',
  },
  {
    words: ['said yes', 'saying yes', 'people please', "couldn't say no", 'couldn’t say no'],
    storyId: 'why-yes-heavy',
  },
  {
    words: ['work', 'office', 'boss', 'meeting', 'deadline', 'inbox', 'shift', 'client'],
    storyId: 'work-follows-home',
  },
  {
    words: ['mom', 'mum', 'dad', 'parents', 'family', 'brother', 'sister'],
    storyId: 'family-weather',
  },
  {
    words: ['reply', 'texted', 'text back', 'seen', 'crush', 'boyfriend', 'girlfriend', 'partner'],
    storyId: 'missing-someone',
  },
  { words: ['friend', 'friends', 'lonely', 'alone'], storyId: 'friends-drift' },
  { words: ['money', 'rent', 'salary', 'debt', 'loan', 'emi', 'bills'], storyId: 'money-weight' },
  {
    words: ['headache', 'tired', 'sick', 'body', 'jaw', 'chest', 'health'],
    storyId: 'body-signals',
  },
  {
    words: ['embarrass', 'awkward', 'everyone saw', 'judged', 'stupid thing'],
    storyId: 'spotlight-effect',
  },
  { words: ['future', 'tomorrow', 'what if', 'worried', 'worry'], storyId: 'worrying-about-later' },
  {
    words: ['hate myself', 'my fault', 'failure', 'not good enough', 'useless'],
    storyId: 'kind-to-yourself',
  },
  {
    words: ['unfinished', 'to-do', 'todo', 'pending', 'procrastinat'],
    storyId: 'unfinished-loops',
  },
];

/**
 * The story Libo attaches to a note: a keyword match from the note itself,
 * else the best fit for the answers and mood, skipping stories picked recently.
 */
export function pickStoryForNote(
  text: string,
  answers: OnboardingAnswers,
  opts: { mood?: Mood | null; recent?: string[] } = {},
): Story {
  const recent = opts.recent ?? [];
  const t = ` ${text.toLowerCase()} `;
  for (const k of NOTE_KEYWORDS) {
    if (recent.includes(k.storyId)) continue;
    if (k.words.some((w) => t.includes(w))) {
      const s = STORIES.find((x) => x.id === k.storyId);
      if (s) return s;
    }
  }
  const ranked = pickStories(answers, { mood: opts.mood, count: STORIES.length });
  return ranked.find((s) => !recent.includes(s.id)) ?? ranked[0] ?? STORIES[0]!;
}

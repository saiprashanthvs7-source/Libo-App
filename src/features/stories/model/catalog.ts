import type { Coping, Loudest, Reason, Topic } from '@/features/onboarding/model/types';

export type StoryShapeName = 'cube' | 'stack' | 'pyramid' | 'cylinder' | 'sphere';

export type StoryTag =
  | Topic
  | `loudest:${Loudest}`
  | `coping:${Coping}`
  | `reason:${Reason}`
  | `mood:${'anxious' | 'low' | 'angry' | 'tired' | 'calm' | 'good'}`
  | 'heavy';

export type Story = {
  id: string;
  /** Short topic label shown in the eyebrow, e.g. "NIGHT". */
  topic: string;
  title: string;
  description: string;
  readMinutes: number;
  shape: StoryShapeName;
  tags: StoryTag[];
};

/**
 * Phase 1 ships a local catalogue. In phase 2 this moves to Supabase and the
 * picker uses note embeddings; the `Story` shape stays the same.
 */
export const STORIES: Story[] = [
  {
    id: 'loud-at-night',
    topic: 'Night',
    title: 'Why your mind gets loud at night',
    description: 'Quiet rooms turn up the volume on worry. One small habit turns it down.',
    readMinutes: 2,
    shape: 'cube',
    tags: ['loudest:night', 'reason:night', 'mood:anxious', 'mood:tired'],
  },
  {
    id: 'holding-it-in',
    topic: 'Keeping it in',
    title: 'Holding it in has a weight',
    description: 'Why naming a feeling makes it smaller, from a UCLA study.',
    readMinutes: 3,
    shape: 'stack',
    tags: ['coping:keep', 'reason:bottled', 'heavy'],
  },
  {
    id: 'work-follows-home',
    topic: 'Work',
    title: 'When work follows you home',
    description: 'How to leave the day at the door, even when your inbox doesn’t.',
    readMinutes: 2,
    shape: 'pyramid',
    tags: ['work', 'loudest:allday', 'mood:tired'],
  },
  {
    id: 'kind-to-yourself',
    topic: 'Myself',
    title: 'Being kind to yourself, for real',
    description: 'Talk to yourself the way you’d talk to a friend. It works.',
    readMinutes: 3,
    shape: 'cylinder',
    tags: ['myself', 'reason:understand', 'mood:low'],
  },
  {
    id: 'worrying-about-later',
    topic: 'The future',
    title: 'Worrying about later, today',
    description: 'Why the mind rehearses tomorrow, and how to bring it back.',
    readMinutes: 2,
    shape: 'sphere',
    tags: ['future', 'mood:anxious'],
  },
  {
    id: 'exam-brain',
    topic: 'Studies',
    title: 'Exam brain is a real thing',
    description: 'Stress narrows focus. A two-minute reset widens it again.',
    readMinutes: 2,
    shape: 'stack',
    tags: ['studies', 'mood:anxious'],
  },
  {
    id: 'family-weather',
    topic: 'Family',
    title: 'Love and friction under one roof',
    description: 'You can care deeply and still need a door that closes.',
    readMinutes: 3,
    shape: 'cube',
    tags: ['family', 'mood:angry'],
  },
  {
    id: 'missing-someone',
    topic: 'Love life',
    title: 'The quiet after a message',
    description: 'Why waiting for a reply feels so loud, and what helps.',
    readMinutes: 2,
    shape: 'sphere',
    tags: ['love', 'mood:low', 'mood:anxious'],
  },
  {
    id: 'friends-drift',
    topic: 'Friends',
    title: 'When friends drift a little',
    description: 'Most friendships bend, not break. Here is how to tell.',
    readMinutes: 2,
    shape: 'cylinder',
    tags: ['friends', 'mood:low'],
  },
  {
    id: 'money-weight',
    topic: 'Money',
    title: 'Money worries take up room',
    description: 'Writing the number down shrinks it. Science explains why.',
    readMinutes: 2,
    shape: 'pyramid',
    tags: ['money', 'heavy'],
  },
  {
    id: 'body-signals',
    topic: 'Health',
    title: 'Your body keeps the score card',
    description: 'Tight jaw, short sleep: small signals worth noticing.',
    readMinutes: 3,
    shape: 'sphere',
    tags: ['health', 'mood:tired'],
  },
  {
    id: 'lighter-after-hard-days',
    topic: 'Hard days',
    title: 'How to feel lighter after a hard day',
    description: 'A three-line note that helps your brain close the loop.',
    readMinutes: 2,
    shape: 'cube',
    tags: ['reason:lighter', 'heavy', 'mood:low'],
  },
];

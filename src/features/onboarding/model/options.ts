import type { IconName } from '@/components/ui';

import type { Coping, DailyMinutes, Loudest, Reason, Topic } from './types';

export const REASONS: { id: Reason; label: string; icon: IconName }[] = [
  { id: 'night', label: 'My mind won’t switch off at night', icon: 'moon' },
  { id: 'lighter', label: 'I want to feel lighter after hard days', icon: 'feather' },
  { id: 'quiet', label: 'I want a few quiet minutes for myself', icon: 'leaf' },
  { id: 'understand', label: 'I want to understand myself better', icon: 'compass' },
  { id: 'cat', label: 'Honestly? I’m here for the cat', icon: 'paw' },
];

export const LOUDEST: { id: Loudest; label: string; hint: string; icon: IconName }[] = [
  { id: 'morning', label: 'Mornings', hint: 'before the day starts', icon: 'sun' },
  { id: 'afternoon', label: 'Afternoons', hint: 'in the middle of it all', icon: 'sunHalf' },
  { id: 'night', label: 'Late at night', hint: 'when it’s finally quiet', icon: 'moon' },
  { id: 'allday', label: 'All day', hint: 'honestly, nonstop', icon: 'clock' },
];

export const COPING: { id: Coping; label: string; hint: string; icon: IconName }[] = [
  { id: 'talk', label: 'Talk it out', hint: 'call a friend, rant a little', icon: 'chat' },
  { id: 'keep', label: 'Keep it in', hint: 'deal with it quietly, alone', icon: 'lock' },
];

export const TOPICS: { id: Topic; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'studies', label: 'Studies' },
  { id: 'family', label: 'Family' },
  { id: 'love', label: 'Love life' },
  { id: 'friends', label: 'Friends' },
  { id: 'money', label: 'Money' },
  { id: 'health', label: 'Health' },
  { id: 'myself', label: 'Myself' },
  { id: 'future', label: 'The future' },
  { id: 'everything', label: 'Everything, lol' },
];

export const DAILY_MINUTES: DailyMinutes[] = [2, 5, 10];

export const labelOf = {
  loudest: (id: Loudest | null) => LOUDEST.find((o) => o.id === id)?.label ?? 'Not sure yet',
  coping: (id: Coping | null) => COPING.find((o) => o.id === id)?.label ?? 'Not sure yet',
  topic: (id: Topic) => TOPICS.find((o) => o.id === id)?.label ?? id,
};

/** When Libo knocks, based on when the user said their mind is loudest. */
export function knockTimeFor(loudest: Loudest | null): {
  hour: number;
  minute: number;
  why: string;
} {
  switch (loudest) {
    case 'morning':
      return { hour: 8, minute: 0, why: 'mornings are loud' };
    case 'afternoon':
      return { hour: 13, minute: 30, why: 'afternoons are loud' };
    case 'allday':
      return { hour: 21, minute: 30, why: 'a calm end to a loud day' };
    case 'night':
    default:
      return { hour: 21, minute: 30, why: 'nights are loud' };
  }
}

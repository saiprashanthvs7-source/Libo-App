import type { OnboardingAnswers } from '@/features/onboarding/model/types';

import { STORIES } from '../model/catalog';
import { pickStories } from '../services/pickStories';

const base: OnboardingAnswers = {
  name: 'Riya',
  reason: 'night',
  heaviness: 7,
  loudest: 'night',
  coping: 'keep',
  topics: ['work', 'myself', 'future'],
  dailyMinutes: 5,
};

describe('pickStories', () => {
  it('returns exactly five unique stories', () => {
    const picked = pickStories(base);
    expect(picked).toHaveLength(5);
    expect(new Set(picked.map((s) => s.id)).size).toBe(5);
  });

  it('matches the Figma home for the sample answers', () => {
    expect(pickStories(base).map((s) => s.id)).toEqual([
      'loud-at-night',
      'holding-it-in',
      'work-follows-home',
      'kind-to-yourself',
      'worrying-about-later',
    ]);
  });

  it('follows the topics the user picked', () => {
    const picked = pickStories({
      ...base,
      reason: 'cat',
      loudest: 'morning',
      coping: 'talk',
      topics: ['money', 'studies'],
    });
    expect(
      picked
        .slice(0, 2)
        .map((s) => s.id)
        .sort(),
    ).toEqual(['exam-brain', 'money-weight']);
  });

  it('is deterministic and still fills five with no answers', () => {
    const empty: OnboardingAnswers = {
      ...base,
      reason: null,
      loudest: null,
      coping: null,
      topics: [],
      heaviness: 3,
    };
    expect(pickStories(empty)).toEqual(pickStories(empty));
    expect(pickStories(empty)).toHaveLength(5);
  });

  it('every catalogue story has the template fields', () => {
    for (const s of STORIES) {
      expect(s.title.length).toBeGreaterThan(0);
      expect(s.description.length).toBeGreaterThan(0);
      expect(['cube', 'stack', 'pyramid', 'cylinder', 'sphere']).toContain(s.shape);
    }
  });
});

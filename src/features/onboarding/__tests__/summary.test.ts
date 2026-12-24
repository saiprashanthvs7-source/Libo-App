import { ONBOARDING_STEPS } from '../flow';
import { buildingSteps, topicPhrase } from '../model/summary';
import type { OnboardingAnswers } from '../model/types';

const a: OnboardingAnswers = {
  name: 'Riya',
  reason: 'night',
  heaviness: 7,
  loudest: 'night',
  coping: 'keep',
  topics: ['work', 'future'],
  dailyMinutes: 5,
};

describe('onboarding summary', () => {
  it('builds the loader checklist from answers', () => {
    expect(buildingSteps(a, new Date(2026, 11, 1))).toEqual([
      'Hanging 31 pockets for December',
      'Setting a 9:30 PM knock (nights are loud)',
      'Choosing 5 stories for a mind that won’t switch off',
      'Picking cards about work and the future',
      'Saving you 5 minutes of Me time',
    ]);
  });

  it('phrases topics naturally', () => {
    expect(topicPhrase({ ...a, topics: ['everything'] })).toBe('everything on your mind');
    expect(topicPhrase({ ...a, topics: ['work', 'money', 'myself'] })).toBe(
      'work, money and myself',
    );
  });

  it('keeps the screen order from the Figma flow', () => {
    expect(ONBOARDING_STEPS[0]).toBe('welcome');
    expect(ONBOARDING_STEPS.at(-1)).toBe('libo-profile');
    expect(ONBOARDING_STEPS.indexOf('name')).toBeLessThan(ONBOARDING_STEPS.indexOf('reason'));
  });
});

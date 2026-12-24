import { router, type Href } from 'expo-router';
import { useCallback } from 'react';

/**
 * The onboarding order lives here and nowhere else. Screens call
 * `useOnboardingStep('reason').next()` instead of hard-coding the next route,
 * so reordering or A/B testing the flow is a one-line change.
 */
export const ONBOARDING_STEPS = [
  'welcome',
  'hello',
  'wall',
  'meet-me-time',
  'meet-stories',
  'name',
  'reason',
  'heaviness',
  'quote-heavy',
  'loudest',
  'coping',
  'quote-words',
  'topics',
  'daily-time',
  'quote-within',
  'building',
  'libo-profile',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

/** Steps that show the question progress bar under the back button. */
const QUESTION_STEPS: OnboardingStep[] = [
  'reason',
  'heaviness',
  'loudest',
  'coping',
  'topics',
  'daily-time',
];

/**
 * After the profile: the first-note path (the "wow" moment), then the Libo+ offer,
 * then sign-up as late as possible, then home.
 */
export const FIRST_NOTE_STEPS = ['mood', 'write', 'reading', 'reply', 'day-one', 'offer'] as const;

/**
 * The question bar starts with a head start: getting the app and telling Libo her
 * name count as steps already done, so the bar never starts empty (people finish a
 * task far more often when they feel they've already begun).
 */
const HEAD_START = 2;

export const routes = {
  signUp: '/sign-up' as Href,
  home: '/home' as Href,
  firstNote: '/mood' as Href,
};

export function useOnboardingStep(step: OnboardingStep) {
  const index = ONBOARDING_STEPS.indexOf(step);
  const qIndex = QUESTION_STEPS.indexOf(step);

  const next = useCallback(() => {
    const nextStep = ONBOARDING_STEPS[index + 1];
    router.push((nextStep ? `/${nextStep}` : routes.firstNote) as Href);
  }, [index]);

  const back = useCallback(() => {
    if (router.canGoBack()) router.back();
  }, []);

  return {
    next,
    back,
    /** 0–1 progress through the question block, or null outside it. */
    progress: qIndex >= 0 ? (qIndex + 1 + HEAD_START) / (QUESTION_STEPS.length + HEAD_START) : null,
  };
}

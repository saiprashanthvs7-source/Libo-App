import { usePathname, type Href } from 'expo-router';

/**
 * The writing screens run in two places: the first note in onboarding and every
 * note after that. Same screens, different next steps.
 */
export function useComposeFlow() {
  const path = usePathname();
  const inApp = path.startsWith('/compose');
  return {
    inApp,
    mood: (inApp ? '/compose/mood' : '/mood') as Href,
    write: (inApp ? '/compose/write' : '/write') as Href,
    reading: (inApp ? '/compose/reading' : '/reading') as Href,
    reply: (inApp ? '/compose/reply' : '/reply') as Href,
    support: (inApp ? '/compose/support' : '/support') as Href,
    /** After the reply: Day 1 celebration in onboarding, Home in the app. */
    after: (inApp ? '/home' : '/day-one') as Href,
  };
}

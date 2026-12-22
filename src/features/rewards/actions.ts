import { router, type Href } from 'expo-router';

import type { PawAction, PawId } from './model/paws';

/** Where a paw's call to action goes. */
export function goToPawAction(action: PawAction) {
  const to: Record<PawAction, Href | null> = {
    write: '/compose/mood' as Href,
    story: '/stories' as Href,
    metime: '/me-time' as Href,
    letgo: '/journal' as Href,
    mood: '/mood-check' as Href,
    voice: null,
  };
  const href = to[action];
  if (href) router.push(href);
}

/** Show the unlock screen for freshly earned paws (the first one; the rest queue on Home). */
export function celebratePaws(ids: PawId[], opts: { replace?: boolean } = {}) {
  const first = ids[0];
  if (!first) return false;
  const href = `/paw/${first}?celebrate=1` as Href;
  if (opts.replace) router.replace(href);
  else router.push(href);
  return true;
}

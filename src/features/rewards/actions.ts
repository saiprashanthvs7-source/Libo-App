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
export function celebratePaws(ids: PawId[], opts: { replace?: boolean; from?: PawOrigin } = {}) {
  const first = ids[0];
  if (!first) return false;
  const href = pawHref(first, opts.from ?? 'home');
  if (opts.replace) router.replace(href);
  else router.push(href);
  return true;
}

/** Where she was when the paw arrived. Decides where "continue" goes after collecting. */
export type PawOrigin = 'write' | 'story' | 'metime' | 'mood' | 'letgo' | 'paws' | 'home';

export const PAW_RETURN: Record<PawOrigin, { label: string; href: Href }> = {
  write: { label: 'See it on my wall', href: '/home' as Href },
  story: { label: 'Back to stories', href: '/stories' as Href },
  metime: { label: 'Back to home', href: '/home' as Href },
  mood: { label: 'Back to home', href: '/home' as Href },
  letgo: { label: 'Back to my journal', href: '/journal' as Href },
  paws: { label: 'See all my paws', href: '/paws' as Href },
  home: { label: 'Back to home', href: '/home' as Href },
};

/** The unlock screen for a freshly earned paw, remembering where she came from. */
export function pawHref(id: PawId | string | undefined, from: PawOrigin): Href {
  if (!id) return '/paws' as Href;
  return `/paw/${id}?celebrate=1&from=${from}` as Href;
}

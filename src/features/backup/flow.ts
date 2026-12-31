import { router } from 'expo-router';

import { useOnboardingStore } from '@/features/onboarding/store';
import { haptics } from '@/lib/haptics';

import { afterSignIn, backupNow } from './service';

/** Onboarding is done: land on Home and take the first encrypted backup quietly. */
export function finishSignIn() {
  haptics.success();
  useOnboardingStore.getState().complete();
  router.dismissAll();
  router.replace('/home');
  backupNow(true).catch(() => {});
}

/**
 * After any successful sign-in: a new account gets its recovery code, an account with a
 * backup from another phone is asked for it, and a known phone goes straight on.
 * `fromSettings` returns to Settings instead of Home at the end.
 */
export async function continueAfterSignIn(fromSettings = false) {
  let next: Awaited<ReturnType<typeof afterSignIn>>;
  try {
    next = await afterSignIn();
  } catch {
    // offline or the server is down: never block her; backup can be set up later in Settings
    next = { kind: 'offline' };
  }
  const from = fromSettings ? 'settings' : 'onboarding';
  if (next.kind === 'new') router.push({ pathname: '/recovery', params: { mode: 'show', from } });
  else if (next.kind === 'needs-code')
    router.push({ pathname: '/recovery', params: { mode: 'enter', from } });
  else if (fromSettings) router.back();
  else finishSignIn();
}

import { router } from 'expo-router';

import { useAppSessionStore } from '@/features/app/store';
import { useAuthStore } from '@/features/auth/store';
import { useJournalStore } from '@/features/journal/store';
import { useMeTimeStore } from '@/features/metime/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useRewardsStore } from '@/features/rewards/store';
import { useStoriesStore } from '@/features/stories/store';
import { cancelKnock } from '@/lib/notifications';
import { kv } from '@/lib/storage';

import { useSettingsStore } from './store';

/**
 * Delete everything Libo keeps on this phone and start again from onboarding.
 * Phase 3 also deletes the server account (required by both app stores).
 */
export async function wipeAllData() {
  await cancelKnock();
  for (const key of [
    'libo.journal',
    'libo.onboarding',
    'libo.auth',
    'libo.metime',
    'libo.rewards',
    'libo.stories',
    'libo.settings',
    'libo.app',
  ]) {
    kv.remove(key);
  }
  useJournalStore.setState({
    notes: [],
    replies: [],
    moodLogs: [],
    litDays: [],
    restDays: [],
    lettingGo: 0,
    draft: null,
    draftMood: null,
  });
  useMeTimeStore.setState({ sessions: [], paused: null, introSeen: false, reminderAsked: false });
  useRewardsStore.setState({ collected: {}, pending: [] });
  useStoriesStore.setState({ finished: {}, saved: [], forYouOpened: [] });
  useSettingsStore.setState({
    plus: null,
    knock: null,
    knocksOn: true,
    aiReplies: true,
    haptics: true,
  });
  useAppSessionStore.setState({ streakSeenDay: null, lastActiveAt: null });
  useAuthStore.setState({ session: null });
  useOnboardingStore.getState().reset();
  router.dismissAll();
  router.replace('/welcome');
}

/** Sign out keeps notes on this phone but returns to the sign-in step. */
export function signOutKeepData() {
  useAuthStore.getState().signOut();
  router.dismissAll();
  router.replace('/sign-up');
}

import { router } from 'expo-router';

import { useAppSessionStore } from '@/features/app/store';
import { deleteServerAccount } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/store';
import { forgetKeys } from '@/features/backup/service';
import { useBackupStore } from '@/features/backup/store';
import { useJournalStore } from '@/features/journal/store';
import { useMeTimeStore } from '@/features/metime/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useRewardsStore } from '@/features/rewards/store';
import { useStoriesStore } from '@/features/stories/store';
import { cancelKnock } from '@/lib/notifications';
import { kv } from '@/lib/storage';

import { useSettingsStore } from './store';

/**
 * Delete everything: the server account with its encrypted backup (required by both
 * app stores), the keys in the keychain, and everything Libo keeps on this phone.
 * Throws if the server account couldn't be deleted, so nothing local is lost silently.
 */
export async function wipeAllData() {
  const session = useAuthStore.getState().session;
  if (session && !session.local) await deleteServerAccount();
  if (session) await forgetKeys(session.userId);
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
    'libo.backup',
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
  useBackupStore.getState().reset();
  useAuthStore.setState({ session: null });
  useOnboardingStore.getState().reset();
  router.dismissAll();
  router.replace('/welcome');
}

/** Sign out keeps notes on this phone but returns to the sign-in step. */
export async function signOutKeepData() {
  await useAuthStore.getState().signOut();
  router.dismissAll();
  router.replace('/sign-up');
}

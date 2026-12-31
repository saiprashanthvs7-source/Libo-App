import { useAppSessionStore } from '@/features/app/store';
import { useJournalStore } from '@/features/journal/store';
import { useMeTimeStore } from '@/features/metime/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useRewardsStore } from '@/features/rewards/store';
import { useSettingsStore } from '@/features/settings/store';
import { useStoriesStore } from '@/features/stories/store';
import { kv } from '@/lib/storage';

/**
 * Everything that makes her wall hers: notes, replies, moods, streak days, paws, stories,
 * Me time history, settings and onboarding answers. Sign-in tokens are left out on
 * purpose (a backup must never carry a way into the account).
 */
const STORES = {
  'libo.journal': useJournalStore,
  'libo.onboarding': useOnboardingStore,
  'libo.metime': useMeTimeStore,
  'libo.rewards': useRewardsStore,
  'libo.stories': useStoriesStore,
  'libo.settings': useSettingsStore,
  'libo.app': useAppSessionStore,
} as const;

type Key = keyof typeof STORES;
export type Snapshot = { v: 1; at: string; data: Partial<Record<Key, string>> };

export function takeSnapshot(): Snapshot {
  const data: Snapshot['data'] = {};
  for (const key of Object.keys(STORES) as Key[]) {
    const raw = kv.getString(key);
    if (raw != null) data[key] = raw;
  }
  return { v: 1, at: new Date().toISOString(), data };
}

/** The part that changes when she does something (the timestamp is left out). */
export function snapshotContent(s: Snapshot): string {
  return JSON.stringify(s.data);
}

/** Writes a restored snapshot back and reloads every store from it. */
export async function applySnapshot(s: Snapshot) {
  for (const key of Object.keys(STORES) as Key[]) {
    const raw = s.data[key];
    if (raw != null) kv.set(key, raw);
  }
  await Promise.all(Object.values(STORES).map((store) => store.persist.rehydrate()));
}

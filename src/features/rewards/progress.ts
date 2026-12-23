import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useJournalStore } from '@/features/journal/store';
import { useMeTimeStore } from '@/features/metime/store';
import { useStoriesStore } from '@/features/stories/store';

import { newlyEarned, type PawId, type ProgressSnapshot } from './model/paws';
import { buildSnapshot } from './model/snapshot';
import { useRewardsStore } from './store';

function snapshotFrom(): ProgressSnapshot {
  const j = useJournalStore.getState();
  const m = useMeTimeStore.getState();
  const st = useStoriesStore.getState();
  return buildSnapshot({
    notes: j.notes,
    moodLogs: j.moodLogs,
    litDays: j.litDays,
    restDays: j.restDays,
    sessions: m.sessions,
    finished: st.finished,
    saved: st.saved,
  });
}

/**
 * Run after anything that can earn a paw (note saved, story finished, Me time
 * ended, story saved, mood logged). New paws are queued as pending and returned
 * so the caller can show the unlock screen right away.
 */
export function checkPaws(): PawId[] {
  const rewards = useRewardsStore.getState();
  const owned = [...(Object.keys(rewards.collected) as PawId[]), ...rewards.pending];
  const fresh = newlyEarned(snapshotFrom(), owned);
  if (fresh.length) rewards.addPending(fresh);
  return fresh;
}

/** Live snapshot for screens (paw progress bars, next-paw cards). */
export function useProgressSnapshot(): ProgressSnapshot {
  const j = useJournalStore(
    useShallow((s) => ({
      notes: s.notes,
      litDays: s.litDays,
      restDays: s.restDays,
      moodLogs: s.moodLogs,
    })),
  );
  const sessions = useMeTimeStore((s) => s.sessions);
  const finished = useStoriesStore((s) => s.finished);
  const saved = useStoriesStore((s) => s.saved);
  return useMemo(
    () => buildSnapshot({ ...j, sessions, finished, saved }),
    [j, sessions, finished, saved],
  );
}

export function useOwnedPaws(): PawId[] {
  const collected = useRewardsStore((s) => s.collected);
  return useMemo(() => Object.keys(collected) as PawId[], [collected]);
}

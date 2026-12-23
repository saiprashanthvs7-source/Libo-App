import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { countLowToCalm, useJournalStore } from '@/features/journal/store';
import { bestSeconds, useMeTimeStore } from '@/features/metime/store';
import { useStoriesStore } from '@/features/stories/store';
import { computeStreak } from '@/features/streak/model';

import { isKindNote, newlyEarned, type PawId, type ProgressSnapshot } from './model/paws';
import { useRewardsStore } from './store';

function snapshotFrom(): ProgressSnapshot {
  const j = useJournalStore.getState();
  const m = useMeTimeStore.getState();
  const st = useStoriesStore.getState();
  const streak = computeStreak(j.litDays, j.restDays);
  return {
    notesWritten: j.notes.length,
    kindNotes: j.notes.filter((n) => !n.flagged && isKindNote(`${n.title} ${n.body}`)).length,
    storiesSaved: st.saved.length,
    storiesFinished: Object.keys(st.finished).length,
    meTimeSessions: m.sessions.filter((s) => s.seconds >= 60).length,
    bestMeTimeSeconds: bestSeconds(m.sessions),
    streak: Math.max(streak.current, streak.best),
    voiceNotes: 0,
    lowToCalm: countLowToCalm(j.notes, j.moodLogs),
  };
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
  return useMemo(() => {
    const streak = computeStreak(j.litDays, j.restDays);
    return {
      notesWritten: j.notes.length,
      kindNotes: j.notes.filter((n) => !n.flagged && isKindNote(`${n.title} ${n.body}`)).length,
      storiesSaved: saved.length,
      storiesFinished: Object.keys(finished).length,
      meTimeSessions: sessions.filter((s) => s.seconds >= 60).length,
      bestMeTimeSeconds: bestSeconds(sessions),
      streak: Math.max(streak.current, streak.best),
      voiceNotes: 0,
      lowToCalm: countLowToCalm(j.notes, j.moodLogs),
    };
  }, [j, sessions, finished, saved]);
}

export function useOwnedPaws(): PawId[] {
  const collected = useRewardsStore((s) => s.collected);
  return useMemo(() => Object.keys(collected) as PawId[], [collected]);
}

import { useMemo } from 'react';

import { useJournalStore } from '@/features/journal/store';

import { computeStreak } from './model';

export function useStreak() {
  const litDays = useJournalStore((s) => s.litDays);
  const restDays = useJournalStore((s) => s.restDays);
  return useMemo(() => computeStreak(litDays, restDays), [litDays, restDays]);
}

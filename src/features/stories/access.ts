import { useIsPlus } from '@/features/settings/store';
import { startOfWeek, localDay } from '@/lib/date';

import { useStoriesStore } from './store';

/**
 * Free tier: every story in the collections, plus one "For you" story (picked
 * from your notes) each week. Libo+ opens every "For you" story.
 */
export function useForYouAccess() {
  const plus = useIsPlus();
  const opened = useStoriesStore((s) => s.forYouOpened);
  const weekStart = localDay(startOfWeek());
  const thisWeek = opened.filter((o) => o.day >= weekStart).map((o) => o.id);
  return {
    plus,
    canOpen: (id: string) => plus || thisWeek.length === 0 || thisWeek.includes(id),
  };
}

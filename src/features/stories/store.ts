import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { localDay } from '@/lib/date';
import { zustandStorage } from '@/lib/storage';

type StoriesState = {
  /** storyId → ISO time it was finished. */
  finished: Record<string, string>;
  saved: string[];
  /** Stories opened from "For you" this week (free tier counts these). */
  forYouOpened: { id: string; day: string }[];
  markFinished: (id: string) => void;
  toggleSaved: (id: string) => void;
  noteForYouOpen: (id: string) => void;
};

export const useStoriesStore = create<StoriesState>()(
  persist(
    (set) => ({
      finished: {},
      saved: [],
      forYouOpened: [],
      markFinished: (id) =>
        set((s) =>
          s.finished[id] ? s : { finished: { ...s.finished, [id]: new Date().toISOString() } },
        ),
      toggleSaved: (id) =>
        set((s) => ({
          saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved],
        })),
      noteForYouOpen: (id) =>
        set((s) =>
          s.forYouOpened.some((o) => o.id === id)
            ? s
            : { forYouOpened: [{ id, day: localDay() }, ...s.forYouOpened].slice(0, 100) },
        ),
    }),
    { name: 'libo.stories', version: 1, storage: createJSONStorage(() => zustandStorage) },
  ),
);

/** True if any story was finished today (for the home ritual cards). */
export const finishedToday = (finished: Record<string, string>) => {
  const today = localDay();
  return Object.values(finished).some((iso) => localDay(new Date(iso)) === today);
};

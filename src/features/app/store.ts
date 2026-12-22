import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

/** Bookkeeping for the open-time logic (splash → streak → home). */
type AppSessionState = {
  /** Day the streak screen was last shown (it shows once a day at most). */
  streakSeenDay: string | null;
  lastActiveAt: string | null;
  setStreakSeen: (day: string) => void;
  touch: () => void;
};

export const useAppSessionStore = create<AppSessionState>()(
  persist(
    (set) => ({
      streakSeenDay: null,
      lastActiveAt: null,
      setStreakSeen: (streakSeenDay) => set({ streakSeenDay }),
      touch: () => set({ lastActiveAt: new Date().toISOString() }),
    }),
    { name: 'libo.app', version: 1, storage: createJSONStorage(() => zustandStorage) },
  ),
);

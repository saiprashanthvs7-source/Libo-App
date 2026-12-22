import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

import type { PawId } from './model/paws';

type RewardsState = {
  /** pawId → ISO time it was collected. */
  collected: Partial<Record<PawId, string>>;
  /** Earned but not yet celebrated: shown as "someone is waiting" on Home. */
  pending: PawId[];
  addPending: (ids: PawId[]) => void;
  collect: (id: PawId) => void;
};

export const useRewardsStore = create<RewardsState>()(
  persist(
    (set) => ({
      collected: {},
      pending: [],
      addPending: (ids) =>
        set((s) => {
          const fresh = ids.filter((id) => !s.collected[id] && !s.pending.includes(id));
          return fresh.length ? { pending: [...s.pending, ...fresh] } : s;
        }),
      collect: (id) =>
        set((s) => ({
          collected: { ...s.collected, [id]: s.collected[id] ?? new Date().toISOString() },
          pending: s.pending.filter((p) => p !== id),
        })),
    }),
    { name: 'libo.rewards', version: 1, storage: createJSONStorage(() => zustandStorage) },
  ),
);

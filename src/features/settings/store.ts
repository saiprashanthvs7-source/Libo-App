import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

export type Plan = 'yearly' | 'monthly';

type SettingsState = {
  knocksOn: boolean;
  /** Null until the user picks; falls back to the onboarding answer. */
  knock: { hour: number; minute: number } | null;
  aiReplies: boolean;
  /**
   * Personal replies: the note is sent privately to Libo's AI to write back.
   * null until the user is asked (once, after their first reply while signed in).
   */
  smartReplies: boolean | null;
  haptics: boolean;
  /** Libo+ (stub until RevenueCat is wired). */
  plus: { plan: Plan; since: string; trialEnds?: string; cancelled?: boolean } | null;
  setKnocksOn: (on: boolean) => void;
  setKnock: (hour: number, minute: number) => void;
  setAiReplies: (on: boolean) => void;
  setSmartReplies: (on: boolean) => void;
  setHaptics: (on: boolean) => void;
  setPlus: (plus: SettingsState['plus']) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      knocksOn: true,
      knock: null,
      aiReplies: true,
      smartReplies: null,
      haptics: true,
      plus: null,
      setKnocksOn: (knocksOn) => set({ knocksOn }),
      setKnock: (hour, minute) => set({ knock: { hour, minute } }),
      setAiReplies: (aiReplies) => set({ aiReplies }),
      setSmartReplies: (smartReplies) => set({ smartReplies }),
      setHaptics: (haptics) => set({ haptics }),
      setPlus: (plus) => set({ plus }),
    }),
    { name: 'libo.settings', version: 1, storage: createJSONStorage(() => zustandStorage) },
  ),
);

export const useIsPlus = () => useSettingsStore((s) => s.plus != null);

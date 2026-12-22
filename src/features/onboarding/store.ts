import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

import type {
  Coping,
  DailyMinutes,
  Loudest,
  OnboardingAnswers,
  Reason,
  Topic,
} from './model/types';

type OnboardingState = OnboardingAnswers & {
  completedAt: string | null;
  setName: (name: string) => void;
  setReason: (reason: Reason) => void;
  setHeaviness: (value: number) => void;
  setLoudest: (value: Loudest) => void;
  setCoping: (value: Coping) => void;
  toggleTopic: (topic: Topic) => void;
  setDailyMinutes: (value: DailyMinutes) => void;
  complete: () => void;
  reset: () => void;
};

const initial: OnboardingAnswers & { completedAt: string | null } = {
  name: '',
  reason: null,
  heaviness: 5,
  loudest: null,
  coping: null,
  topics: [],
  dailyMinutes: null,
  completedAt: null,
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initial,
      setName: (name) => set({ name: name.trim().slice(0, 24) }),
      setReason: (reason) => set({ reason }),
      setHeaviness: (heaviness) =>
        set({ heaviness: Math.min(10, Math.max(1, Math.round(heaviness))) }),
      setLoudest: (loudest) => set({ loudest }),
      setCoping: (coping) => set({ coping }),
      toggleTopic: (topic) =>
        set((s) => {
          if (topic === 'everything')
            return { topics: s.topics.includes('everything') ? [] : ['everything'] };
          const without = s.topics.filter((t) => t !== topic && t !== 'everything');
          return { topics: s.topics.includes(topic) ? without : [...without, topic] };
        }),
      setDailyMinutes: (dailyMinutes) => set({ dailyMinutes }),
      complete: () => set({ completedAt: new Date().toISOString() }),
      reset: () => set(initial),
    }),
    {
      name: 'libo.onboarding',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({
        name,
        reason,
        heaviness,
        loudest,
        coping,
        topics,
        dailyMinutes,
        completedAt,
      }) => ({
        name,
        reason,
        heaviness,
        loudest,
        coping,
        topics,
        dailyMinutes,
        completedAt,
      }),
    },
  ),
);

/** Read the answers as one plain object (for services that personalise content). */
export const selectAnswers = (s: OnboardingState): OnboardingAnswers => ({
  name: s.name,
  reason: s.reason,
  heaviness: s.heaviness,
  loudest: s.loudest,
  coping: s.coping,
  topics: s.topics,
  dailyMinutes: s.dailyMinutes,
});

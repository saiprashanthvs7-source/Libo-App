import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { localDay } from '@/lib/date';
import { zustandStorage } from '@/lib/storage';

import type { MeTimeLength, MeTimeSound } from './model/sounds';

export type MeTimeSession = {
  id: string;
  startedAt: string;
  localDay: string;
  /** Seconds actually spent. */
  seconds: number;
  targetSeconds: number;
  sound: MeTimeSound['id'];
  completed: boolean;
};

/** A session the app was closed in the middle of, so it can resume the same day. */
export type PausedSession = {
  remaining: number;
  targetSeconds: number;
  doneSeconds: number;
  sound: MeTimeSound['id'];
  at: string;
  localDay: string;
};

type MeTimeState = {
  introSeen: boolean;
  length: MeTimeLength;
  sound: MeTimeSound['id'];
  sessions: MeTimeSession[];
  paused: PausedSession | null;
  /** The "when could you use five minutes?" ask shows once, after the first session. */
  reminderAsked: boolean;
  setIntroSeen: () => void;
  setLength: (length: MeTimeLength) => void;
  setSound: (sound: MeTimeSound['id']) => void;
  addSession: (s: Omit<MeTimeSession, 'id' | 'localDay'>) => MeTimeSession;
  setPaused: (p: Omit<PausedSession, 'at' | 'localDay'> | null) => void;
  setReminderAsked: () => void;
};

export const useMeTimeStore = create<MeTimeState>()(
  persist(
    (set) => ({
      introSeen: false,
      length: 5,
      sound: 'calmGarden',
      sessions: [],
      paused: null,
      reminderAsked: false,
      setIntroSeen: () => set({ introSeen: true }),
      setLength: (length) => set({ length }),
      setSound: (sound) => set({ sound }),
      addSession: (input) => {
        const started = new Date(input.startedAt);
        const session: MeTimeSession = {
          ...input,
          id: `${started.getTime().toString(36)}`,
          localDay: localDay(started),
        };
        set((s) => ({ sessions: [session, ...s.sessions].slice(0, 1000), paused: null }));
        return session;
      },
      setPaused: (p) =>
        set({ paused: p ? { ...p, at: new Date().toISOString(), localDay: localDay() } : null }),
      setReminderAsked: () => set({ reminderAsked: true }),
    }),
    {
      name: 'libo.metime',
      version: 3,
      storage: createJSONStorage(() => zustandStorage),
      // v2: the default sound became Calm garden; move everyone off the old noise default
      migrate: (state, version) => {
        const s = state as Partial<MeTimeState>;
        // v3: noisy sounds (rain, ocean hush, brown noise, kettle) were retired
        const gone = ['brownNoise', 'rainOnWindow', 'oceanHush', 'kettleAndRain', 'singingBowl'];
        if (version < 3 && gone.includes(String(s.sound))) s.sound = 'calmGarden';
        return s as MeTimeState;
      },
    },
  ),
);

export const minutesToday = (sessions: MeTimeSession[]) => {
  const today = localDay();
  return Math.ceil(
    sessions.filter((s) => s.localDay === today).reduce((sum, s) => sum + s.seconds, 0) / 60,
  );
};

export const sessionsToday = (sessions: MeTimeSession[]) =>
  sessions.filter((s) => s.localDay === localDay()).length;

export const bestSeconds = (sessions: MeTimeSession[]) =>
  sessions.reduce((m, s) => Math.max(m, Math.min(s.seconds, 3600)), 0);

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { localDay } from '@/lib/date';
import { zustandStorage } from '@/lib/storage';

import type { Story } from '@/features/stories/model/catalog';

import type { Mood } from './model/mood';

export type Note = {
  id: string;
  mood: Mood | null;
  title: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
  localDay: string;
  /** "How do you feel about it now?" check-ins added later from note detail. */
  moodAfter?: { mood: Mood; at: string } | null;
  /** The reply was replaced by the support screen; no paw or story for this note. */
  flagged?: boolean;
};

export type LiboReply = {
  noteId: string;
  text: string;
  /** A library story matched to the note (always set, also the offline fallback). */
  storyId: string;
  /** A short story Libo wrote for this note (personal replies only). */
  personal?: Story;
  /** 'ai' when written for this note, 'offline' for Libo's built-in replies. */
  source?: 'ai' | 'offline';
};

/** A mood logged on its own (no note). It still lights the day. */
export type MoodLog = { mood: Mood; at: string; localDay: string };

/** Autosaved while typing, so an unfinished note survives closing the app. */
export type Draft = {
  mood: Mood | null;
  title: string;
  body: string;
  updatedAt: string;
  editingId?: string;
};

type JournalState = {
  draftMood: Mood | null;
  draft: Draft | null;
  notes: Note[];
  replies: LiboReply[];
  moodLogs: MoodLog[];
  /** Local days (YYYY-MM-DD) with a note or a mood: the streak source on device. */
  litDays: string[];
  /** Days protected by a rest day (one per week). */
  restDays: string[];
  /** How many notes were let go (for the Fist bump paw). Notes themselves are deleted. */
  lettingGo: number;

  setDraftMood: (mood: Mood | null) => void;
  saveDraft: (draft: Omit<Draft, 'updatedAt'>) => void;
  clearDraft: () => void;
  saveNote: (input: { title: string; body: string; flagged?: boolean }) => Note;
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'body' | 'mood'>>) => void;
  /** Let a note go: removes it and its reply. Returns what's needed to undo. */
  letGo: (id: string) => { note: Note; reply?: LiboReply } | null;
  undoLetGo: (snapshot: { note: Note; reply?: LiboReply }) => void;
  addMoodAfter: (id: string, mood: Mood) => void;
  logMood: (mood: Mood) => void;
  saveReply: (reply: LiboReply) => void;
  /** Marks a note for the support screen after it was saved (e.g. the server's safety check). */
  flagNote: (id: string) => void;
  addRestDay: (day: string) => void;
};

const newId = (now: Date) =>
  `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const light = (days: string[], day: string) => (days.includes(day) ? days : [...days, day]);

/**
 * Notes live on the device (MMKV). A later phase moves them to encrypted SQLite
 * with sync (see the system design doc); this store's API stays the same.
 */
export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      draftMood: null,
      draft: null,
      notes: [],
      replies: [],
      moodLogs: [],
      litDays: [],
      restDays: [],
      lettingGo: 0,

      setDraftMood: (draftMood) => set({ draftMood }),
      saveDraft: (draft) =>
        set({
          draft:
            draft.title.trim() || draft.body.trim()
              ? { ...draft, updatedAt: new Date().toISOString() }
              : null,
        }),
      clearDraft: () => set({ draft: null }),

      saveNote: ({ title, body, flagged }) => {
        const now = new Date();
        const note: Note = {
          id: newId(now),
          mood: get().draftMood,
          title: title.trim(),
          body: body.trim(),
          createdAt: now.toISOString(),
          localDay: localDay(now),
          flagged: flagged || undefined,
        };
        set((s) => ({
          notes: [note, ...s.notes],
          litDays: light(s.litDays, note.localDay),
          draftMood: null,
          draft: null,
        }));
        return note;
      },

      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? {
                  ...n,
                  ...patch,
                  title: (patch.title ?? n.title).trim(),
                  body: (patch.body ?? n.body).trim(),
                  updatedAt: new Date().toISOString(),
                }
              : n,
          ),
          draft: null,
        })),

      letGo: (id) => {
        const note = get().notes.find((n) => n.id === id);
        if (!note) return null;
        const reply = get().replies.find((r) => r.noteId === id);
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
          replies: s.replies.filter((r) => r.noteId !== id),
          lettingGo: s.lettingGo + 1,
        }));
        return { note, reply };
      },

      undoLetGo: ({ note, reply }) =>
        set((s) => ({
          notes: [...s.notes, note].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
          replies: reply ? [reply, ...s.replies] : s.replies,
          lettingGo: Math.max(0, s.lettingGo - 1),
        })),

      addMoodAfter: (id, mood) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, moodAfter: { mood, at: new Date().toISOString() } } : n,
          ),
        })),

      logMood: (mood) => {
        const now = new Date();
        const day = localDay(now);
        set((s) => ({
          moodLogs: [{ mood, at: now.toISOString(), localDay: day }, ...s.moodLogs].slice(0, 500),
          litDays: light(s.litDays, day),
        }));
      },

      saveReply: (reply) =>
        set((s) => ({
          replies: [reply, ...s.replies.filter((r) => r.noteId !== reply.noteId)],
        })),

      flagNote: (id) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, flagged: true } : n)),
          replies: s.replies.filter((r) => r.noteId !== id),
        })),

      addRestDay: (day) => set((s) => ({ restDays: light(s.restDays, day) })),
    }),
    {
      name: 'libo.journal',
      version: 2,
      storage: createJSONStorage(() => zustandStorage),
      migrate: (persisted) => {
        const s = (persisted ?? {}) as Partial<JournalState>;
        return {
          ...s,
          draft: s.draft ?? null,
          moodLogs: s.moodLogs ?? [],
          restDays: s.restDays ?? [],
          lettingGo: s.lettingGo ?? 0,
        } as JournalState;
      },
      partialize: ({
        notes,
        replies,
        litDays,
        draftMood,
        draft,
        moodLogs,
        restDays,
        lettingGo,
      }) => ({ notes, replies, litDays, draftMood, draft, moodLogs, restDays, lettingGo }),
    },
  ),
);

/** Moods for the Pat pat paw (low to calm in one night). */
export const HEAVY_MOODS: Mood[] = ['low', 'anxious', 'angry', 'tired'];
export const LIGHT_MOODS: Mood[] = ['calm', 'good'];

/** Days where the user logged a heavy mood and later the same day a light one. */
export function countLowToCalm(notes: Note[], moodLogs: MoodLog[]): number {
  const byDay = new Map<string, { at: string; mood: Mood }[]>();
  const push = (day: string, at: string, mood: Mood | null | undefined) => {
    if (!mood) return;
    byDay.set(day, [...(byDay.get(day) ?? []), { at, mood }]);
  };
  for (const n of notes) {
    push(n.localDay, n.createdAt, n.mood);
    if (n.moodAfter) push(localDay(new Date(n.moodAfter.at)), n.moodAfter.at, n.moodAfter.mood);
  }
  for (const m of moodLogs) push(m.localDay, m.at, m.mood);
  let count = 0;
  for (const entries of byDay.values()) {
    const sorted = [...entries].sort((x, y) => x.at.localeCompare(y.at));
    const firstHeavy = sorted.findIndex((e) => HEAVY_MOODS.includes(e.mood));
    if (firstHeavy >= 0 && sorted.slice(firstHeavy + 1).some((e) => LIGHT_MOODS.includes(e.mood)))
      count += 1;
  }
  return count;
}

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { localDay } from '@/lib/date';
import { zustandStorage } from '@/lib/storage';

import type { Mood } from './model/mood';

export type Note = {
  id: string;
  mood: Mood | null;
  title: string;
  body: string;
  createdAt: string;
  localDay: string;
};

export type LiboReply = { noteId: string; text: string; storyId: string };

type JournalState = {
  draftMood: Mood | null;
  notes: Note[];
  replies: LiboReply[];
  /** Local days (YYYY-MM-DD) with at least one note: the streak source on device. */
  litDays: string[];
  setDraftMood: (mood: Mood) => void;
  saveNote: (input: { title: string; body: string }) => Note;
  saveReply: (reply: LiboReply) => void;
};

/**
 * Phase 1 keeps the first note in MMKV. Phase 2 moves notes to encrypted
 * SQLite + sync (see the system design doc); this store's API stays the same.
 */
export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      draftMood: null,
      notes: [],
      replies: [],
      litDays: [],
      setDraftMood: (draftMood) => set({ draftMood }),
      saveNote: ({ title, body }) => {
        const now = new Date();
        const note: Note = {
          id: `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          mood: get().draftMood,
          title: title.trim(),
          body: body.trim(),
          createdAt: now.toISOString(),
          localDay: localDay(now),
        };
        set((s) => ({
          notes: [note, ...s.notes],
          litDays: s.litDays.includes(note.localDay) ? s.litDays : [...s.litDays, note.localDay],
          draftMood: null,
        }));
        return note;
      },
      saveReply: (reply) =>
        set((s) => ({ replies: [reply, ...s.replies.filter((r) => r.noteId !== reply.noteId)] })),
    }),
    {
      name: 'libo.journal',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ notes, replies, litDays, draftMood }) => ({
        notes,
        replies,
        litDays,
        draftMood,
      }),
    },
  ),
);

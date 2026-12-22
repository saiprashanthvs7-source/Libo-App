import { create } from 'zustand';

import type { LiboReply, Note } from './store';

/** In-memory only: the last note let go, so My Journal can offer "Undo" for a few seconds. */
export const useUndoStore = create<{
  last: { note: Note; reply?: LiboReply } | null;
  set: (last: { note: Note; reply?: LiboReply } | null) => void;
}>((set) => ({ last: null, set: (last) => set({ last }) }));

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

type BackupState = {
  /** When the last encrypted backup reached the server. */
  lastBackupAt: string | null;
  /** Fingerprint of what was uploaded, to skip uploads when nothing changed. */
  lastFingerprint: string | null;
  /** Back up by itself when the app goes to the background. */
  auto: boolean;
  busy: boolean;
  setAuto: (on: boolean) => void;
  markBackedUp: (at: string, fp: string) => void;
  setBusy: (b: boolean) => void;
  reset: () => void;
};

export const useBackupStore = create<BackupState>()(
  persist(
    (set) => ({
      lastBackupAt: null,
      lastFingerprint: null,
      auto: true,
      busy: false,
      setAuto: (auto) => set({ auto }),
      markBackedUp: (lastBackupAt, lastFingerprint) => set({ lastBackupAt, lastFingerprint }),
      setBusy: (busy) => set({ busy }),
      reset: () => set({ lastBackupAt: null, lastFingerprint: null }),
    }),
    {
      name: 'libo.backup',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ lastBackupAt, lastFingerprint, auto }) => ({
        lastBackupAt,
        lastFingerprint,
        auto,
      }),
    },
  ),
);

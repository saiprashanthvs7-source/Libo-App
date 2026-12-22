import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

import { signIn as signInWith, type AuthProvider, type Session } from './services/authService';

type AuthState = {
  session: Session | null;
  pending: AuthProvider | null;
  error: string | null;
  signIn: (provider: AuthProvider) => Promise<boolean>;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      pending: null,
      error: null,
      signIn: async (provider) => {
        if (get().pending) return false;
        set({ pending: provider, error: null });
        try {
          const session = await signInWith(provider);
          set({ session, pending: null });
          return true;
        } catch {
          set({ pending: null, error: 'That didn’t work. Please try again.' });
          return false;
        }
      },
      signOut: () => set({ session: null }),
    }),
    {
      name: 'libo.auth',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ session }) => ({ session }),
    },
  ),
);

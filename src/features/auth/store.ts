import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

import {
  AuthCancelled,
  sendEmailCode,
  signInWithApple,
  signInWithGoogle,
  signOutEverywhere,
  completeEmailLink,
  verifyEmailCode,
  type AuthProvider,
  type Session,
} from './services/authService';

type AuthState = {
  session: Session | null;
  pending: AuthProvider | null;
  error: string | null;
  /** Google or Apple. Resolves to the session, or null if she cancelled or it failed. */
  signIn: (provider: 'google' | 'apple') => Promise<Session | null>;
  sendCode: (email: string) => Promise<boolean>;
  verifyCode: (email: string, code: string) => Promise<Session | null>;
  /** The email sign-in link opened the app. */
  completeLink: (code: string) => Promise<Session | null>;
  clearError: () => void;
  signOut: () => Promise<void>;
};

const FRIENDLY = 'That didn’t work. Please check your connection and try again.';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      const run = async <T>(provider: AuthProvider, job: () => Promise<T>, msg = FRIENDLY) => {
        if (get().pending) return null;
        set({ pending: provider, error: null });
        try {
          const out = await job();
          set({ pending: null });
          return out;
        } catch (e) {
          set({ pending: null, error: e instanceof AuthCancelled ? null : msg });
          return null;
        }
      };
      return {
        session: null,
        pending: null,
        error: null,
        signIn: async (provider) => {
          const session = await run(
            provider,
            provider === 'google' ? signInWithGoogle : signInWithApple,
          );
          if (session) set({ session });
          return session;
        },
        sendCode: async (email) =>
          (await run('email', async () => {
            await sendEmailCode(email);
            return true;
          })) === true,
        verifyCode: async (email, code) => {
          const session = await run(
            'email',
            () => verifyEmailCode(email, code),
            'That code didn’t match. Check the latest email and try again.',
          );
          if (session) set({ session });
          return session;
        },
        completeLink: async (code) => {
          const session = await run(
            'email',
            () => completeEmailLink(code),
            'That sign-in link has expired. Ask for a new one.',
          );
          if (session) set({ session });
          return session;
        },
        clearError: () => set({ error: null }),
        signOut: async () => {
          await signOutEverywhere();
          set({ session: null });
        },
      };
    },
    {
      name: 'libo.auth',
      version: 2,
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ session }) => ({ session }),
      // v1 sessions were local stand-ins; keep them so nobody is signed out by the update
      migrate: (state) => state as { session: Session | null },
    },
  ),
);

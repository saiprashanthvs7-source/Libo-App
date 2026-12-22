export type AuthProvider = 'apple' | 'google';

export type Session = {
  userId: string;
  provider: AuthProvider;
  createdAt: string;
};

/**
 * Phase 1 stub. Phase 2 wires this to Supabase Auth:
 *  - Apple: `expo-apple-authentication` → `supabase.auth.signInWithIdToken({ provider: 'apple', token })`
 *  - Google: Google Sign-In → `supabase.auth.signInWithIdToken({ provider: 'google', token })`
 * Screens only call `signIn()`, so nothing else changes when the real backend lands.
 */
export async function signIn(provider: AuthProvider): Promise<Session> {
  await new Promise((r) => setTimeout(r, 700));
  return {
    userId: `local-${Date.now().toString(36)}`,
    provider,
    createdAt: new Date().toISOString(),
  };
}

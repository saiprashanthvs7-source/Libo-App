export type AuthProvider = 'google' | 'facebook' | 'email';

export type Session = {
  userId: string;
  provider: AuthProvider;
  createdAt: string;
};

/**
 * Phase 1 stub. Phase 2 wires this to Supabase Auth:
 *  - Google: Google Sign-In → `supabase.auth.signInWithIdToken({ provider: 'google', token })`
 *  - Facebook: `supabase.auth.signInWithOAuth({ provider: 'facebook' })` in a browser session
 *  - Email: a magic link, `supabase.auth.signInWithOtp({ email })`
 * The app ships on Android first, so there is no Apple sign-in.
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

import * as AppleAuthentication from 'expo-apple-authentication';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { isBackendConfigured, supabase } from '@/lib/supabase';

export type AuthProvider = 'google' | 'apple' | 'email';

export type Session = {
  userId: string;
  provider: AuthProvider;
  email?: string | null;
  createdAt: string;
  /** True for the offline stand-in account used when no backend is configured. */
  local?: boolean;
};

/** She closed the sign-in window: not an error, just stay on the screen. */
export class AuthCancelled extends Error {
  constructor() {
    super('cancelled');
  }
}

WebBrowser.maybeCompleteAuthSession();

/** True while the Google sheet is open, so the callback route leaves its code alone. */
let browserSignInOpen = false;
export const isBrowserSignInOpen = () => browserSignInOpen;

const callbackUrl = () => Linking.createURL('auth-callback');

function localSession(provider: AuthProvider, email?: string): Session {
  return {
    userId: `local-${Date.now().toString(36)}`,
    provider,
    email: email ?? null,
    createdAt: new Date().toISOString(),
    local: true,
  };
}

function toSession(
  user: { id: string; email?: string | null; created_at: string },
  provider: AuthProvider,
): Session {
  return { userId: user.id, provider, email: user.email ?? null, createdAt: user.created_at };
}

/** Sign in with Apple is offered on iPhone only (Apple requires it next to Google there). */
export const appleAvailable = Platform.OS === 'ios';

/**
 * Google through Supabase in a secure browser sheet (PKCE). No extra native SDK: the
 * browser comes back to `libo://auth-callback` with a one-time code we exchange.
 */
export async function signInWithGoogle(): Promise<Session> {
  if (!supabase) {
    await new Promise((r) => setTimeout(r, 600));
    return localSession('google');
  }
  const redirectTo = callbackUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error || !data.url) throw error ?? new Error('no-url');
  browserSignInOpen = true;
  let result: WebBrowser.WebBrowserAuthSessionResult;
  try {
    result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  } finally {
    browserSignInOpen = false;
  }
  if (result.type !== 'success') throw new AuthCancelled();
  const code = new URL(result.url).searchParams.get('code');
  if (!code) throw new Error('no-code');
  const exchanged = await supabase.auth.exchangeCodeForSession(code);
  if (exchanged.error || !exchanged.data.user) throw exchanged.error ?? new Error('no-user');
  return toSession(exchanged.data.user, 'google');
}

export async function signInWithApple(): Promise<Session> {
  if (!supabase) return localSession('apple');
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') throw new AuthCancelled();
    throw e;
  }
  if (!credential.identityToken) throw new Error('no-token');
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
  });
  if (error || !data.user) throw error ?? new Error('no-user');
  return toSession(data.user, 'apple');
}

/**
 * Step 1 of email sign-in. Supabase emails a sign-in link (and a 6-digit code once the
 * email template includes it). Tapping the link opens `libo://auth-callback?code=…`.
 */
export async function sendEmailCode(email: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: callbackUrl() },
  });
  if (error) throw error;
}

/** Step 2 (link): the email link came back to the app with a one-time code. */
export async function completeEmailLink(code: string): Promise<Session> {
  if (!supabase) throw new Error('offline');
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) throw error ?? new Error('no-user');
  return toSession(data.user, 'email');
}

/** Step 2 (code): check the code she typed. */
export async function verifyEmailCode(email: string, code: string): Promise<Session> {
  if (!supabase) return localSession('email', email);
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  if (error || !data.user) throw error ?? new Error('no-user');
  return toSession(data.user, 'email');
}

export async function signOutEverywhere(): Promise<void> {
  if (supabase) await supabase.auth.signOut().catch(() => {});
}

/**
 * Deletes the server account and everything stored with it (backups, vault, profile),
 * as both app stores require. Runs the `delete_my_account` function from the schema.
 */
export async function deleteServerAccount(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  await supabase.auth.signOut().catch(() => {});
}

export { isBackendConfigured };

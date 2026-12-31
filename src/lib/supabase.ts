import 'react-native-url-polyfill/auto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { kv } from './storage';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/**
 * False until the Supabase URL and anon key are in `.env` (see docs/BACKEND.md).
 * Without them Libo still runs fully on the phone: sign-in falls back to a local
 * account and backup is simply unavailable, so development never breaks.
 */
export const isBackendConfigured = Boolean(url && anonKey);

/** The anon key is public by design: every table is locked with row-level security. */
export const supabase: SupabaseClient | null = isBackendConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        storage: {
          getItem: (k) => kv.getString(k) ?? null,
          setItem: (k, v) => kv.set(k, v),
          removeItem: (k) => kv.remove(k),
        },
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    })
  : null;

// Refresh the sign-in token only while the app is open (Supabase's advice for mobile).
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

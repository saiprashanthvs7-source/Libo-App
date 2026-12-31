import { useAuthStore } from '@/features/auth/store';
import { ensureSecureRandom } from '@/lib/crypto/prng';
import {
  fingerprint,
  keyFromString,
  keyToString,
  newDataKey,
  newRecoveryCode,
  normalizeRecoveryCode,
  openText,
  sealText,
  unwrapKey,
  wrapKey,
} from '@/lib/crypto/vault';
import { secureKeys } from '@/lib/secureKeys';
import { supabase } from '@/lib/supabase';

import { applySnapshot, snapshotContent, takeSnapshot, type Snapshot } from './snapshot';
import { useBackupStore } from './store';

/**
 * Encrypted backup. The phone seals a snapshot of her wall with her data key and
 * uploads only the sealed bytes. The server keeps the data key wrapped by her
 * recovery code, which never leaves her phone. Nobody else, us included, can read it.
 *
 * Tables (see supabase/migrations): `vaults` (one wrapped key per account) and
 * `backups` (one sealed snapshot per account, replaced on every backup).
 */

export type AfterSignIn =
  /** Brand-new account: a key and recovery code were made; show the code. */
  | { kind: 'new'; recoveryCode: string }
  /** The account has a backup from another phone: ask for the recovery code. */
  | { kind: 'needs-code' }
  /** This phone already holds the key (signed in here before). */
  | { kind: 'ready' }
  /** No backend configured, or a local account. */
  | { kind: 'offline' };

function liveUser() {
  const s = useAuthStore.getState().session;
  return supabase && s && !s.local ? s : null;
}

async function loadKey(userId: string) {
  const raw = await secureKeys.getDataKey(userId);
  return raw ? keyFromString(raw) : null;
}

/** Make a fresh data key and recovery code, and store the wrapped key on the server. */
async function createVault(userId: string): Promise<string> {
  ensureSecureRandom();
  const key = newDataKey();
  const code = newRecoveryCode();
  const w = wrapKey(key, code);
  const { error } = await supabase!.from('vaults').upsert({
    user_id: userId,
    wrapped_key: w.wrapped,
    wrap_nonce: w.nonce,
    salt: w.salt,
    version: w.version,
  });
  if (error) throw error;
  await secureKeys.setDataKey(userId, keyToString(key));
  await secureKeys.setRecoveryCode(userId, code);
  useBackupStore.getState().reset();
  return code;
}

/** Decide what the sign-in step should do next. */
export async function afterSignIn(): Promise<AfterSignIn> {
  const s = liveUser();
  if (!s) return { kind: 'offline' };
  if (await loadKey(s.userId)) return { kind: 'ready' };
  const { data, error } = await supabase!
    .from('vaults')
    .select('user_id')
    .eq('user_id', s.userId)
    .maybeSingle();
  if (error) throw error;
  if (data) return { kind: 'needs-code' };
  return { kind: 'new', recoveryCode: await createVault(s.userId) };
}

/** On a new phone: open the vault with her recovery code. False if the code is wrong. */
export async function unlockWithCode(input: string): Promise<boolean> {
  const s = liveUser();
  if (!s) return false;
  const code = normalizeRecoveryCode(input);
  if (!code) return false;
  const { data, error } = await supabase!
    .from('vaults')
    .select('wrapped_key, wrap_nonce, salt')
    .eq('user_id', s.userId)
    .single();
  if (error || !data) throw error ?? new Error('no-vault');
  const key = unwrapKey(
    { wrapped: data.wrapped_key, nonce: data.wrap_nonce, salt: data.salt },
    code,
  );
  if (!key) return false;
  await secureKeys.setDataKey(s.userId, keyToString(key));
  await secureKeys.setRecoveryCode(s.userId, code);
  return true;
}

/** Lost the code: start a new vault. The old backup can never be opened again. */
export async function startFresh(): Promise<string> {
  const s = liveUser();
  if (!s) throw new Error('signed-out');
  await supabase!.from('backups').delete().eq('user_id', s.userId);
  return createVault(s.userId);
}

/** Download, open and apply the latest backup. False when there is none yet. */
export async function restoreLatest(): Promise<boolean> {
  const s = liveUser();
  if (!s) return false;
  const key = await loadKey(s.userId);
  if (!key) return false;
  const { data, error } = await supabase!
    .from('backups')
    .select('ciphertext, nonce')
    .eq('user_id', s.userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return false;
  const text = openText({ cipher: data.ciphertext, nonce: data.nonce }, key);
  if (!text) throw new Error('cannot-open');
  const snap = JSON.parse(text) as Snapshot;
  await applySnapshot(snap);
  useBackupStore.getState().markBackedUp(snap.at, fingerprint(snapshotContent(snap)));
  return true;
}

/**
 * Seal and upload a snapshot. With `onlyIfChanged`, nothing is sent when the wall is the
 * same as last time. Returns 'done', 'unchanged' or 'unavailable' (signed out / no key).
 */
export async function backupNow(
  onlyIfChanged = false,
): Promise<'done' | 'unchanged' | 'unavailable'> {
  const s = liveUser();
  if (!s) return 'unavailable';
  const key = await loadKey(s.userId);
  if (!key) return 'unavailable';
  const b = useBackupStore.getState();
  if (b.busy) return 'unchanged';
  const snap = takeSnapshot();
  const fp = fingerprint(snapshotContent(snap));
  if (onlyIfChanged && fp === b.lastFingerprint) return 'unchanged';
  b.setBusy(true);
  try {
    ensureSecureRandom();
    const sealed = sealText(JSON.stringify(snap), key);
    const { error } = await supabase!.from('backups').upsert({
      user_id: s.userId,
      ciphertext: sealed.cipher,
      nonce: sealed.nonce,
      version: 1,
      size_bytes: sealed.cipher.length,
      updated_at: snap.at,
    });
    if (error) throw error;
    useBackupStore.getState().markBackedUp(snap.at, fp);
    return 'done';
  } finally {
    useBackupStore.getState().setBusy(false);
  }
}

export async function getRecoveryCode(): Promise<string | null> {
  const s = liveUser();
  return s ? secureKeys.getRecoveryCode(s.userId) : null;
}

/** True when backup can run on this phone (signed in for real and the key is here). */
export async function backupReady(): Promise<boolean> {
  const s = liveUser();
  return !!s && !!(await loadKey(s.userId));
}

/** Forget this account's keys on this phone (sign-out or account deletion). */
export async function forgetKeys(userId: string) {
  await secureKeys.forget(userId);
  useBackupStore.getState().reset();
}

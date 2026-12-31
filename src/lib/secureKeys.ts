import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { kv } from './storage';

/**
 * Secrets that must never sit in plain app storage: the backup data key and the
 * recovery code. They live in the phone's keychain (iOS) or keystore (Android). On web
 * (preview only) they fall back to local storage.
 */
const web = Platform.OS === 'web';
const k = (name: 'dataKey' | 'recovery', userId: string) => `libo.${name}.${userId}`;

async function get(key: string) {
  if (web) return kv.getString(key) ?? null;
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function set(key: string, value: string) {
  if (web) return kv.set(key, value);
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

async function del(key: string) {
  if (web) return kv.remove(key);
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // already gone
  }
}

export const secureKeys = {
  getDataKey: (userId: string) => get(k('dataKey', userId)),
  setDataKey: (userId: string, v: string) => set(k('dataKey', userId), v),
  getRecoveryCode: (userId: string) => get(k('recovery', userId)),
  setRecoveryCode: (userId: string, v: string) => set(k('recovery', userId), v),
  forget: async (userId: string) => {
    await del(k('dataKey', userId));
    await del(k('recovery', userId));
  },
};

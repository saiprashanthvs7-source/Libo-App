import type { StateStorage } from 'zustand/middleware';

/**
 * Key-value storage for persisted app state.
 *
 * MMKV is a synchronous store (~30x faster than AsyncStorage), so persisted state
 * is ready on the first frame. It is a native (Nitro) module, so it only exists in
 * a development or release build of Libo. In Expo Go, or in a build made before
 * the module was linked, we fall back to an in-memory store: the app still runs,
 * it just forgets onboarding answers when it is closed.
 */
type KV = {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
};

function createMemoryKV(): KV {
  const map = new Map<string, string>();
  return {
    getString: (k) => map.get(k),
    set: (k, v) => {
      map.set(k, v);
    },
    remove: (k) => {
      map.delete(k);
    },
  };
}

function createKV(): { kv: KV; persistent: boolean } {
  try {
    // Lazy require so a missing native module can't crash the app at import time.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
    const mmkv = createMMKV({ id: 'libo' });
    return {
      persistent: true,
      kv: {
        getString: (k) => mmkv.getString(k),
        set: (k, v) => mmkv.set(k, v),
        remove: (k) => {
          mmkv.remove(k);
        },
      },
    };
  } catch {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[storage] MMKV is not available in this build; using in-memory storage.');
    }
    return { kv: createMemoryKV(), persistent: false };
  }
}

const store = createKV();

export const kv = store.kv;
/** False when running without MMKV (e.g. Expo Go): data won't survive an app restart. */
export const isStoragePersistent = store.persistent;

/** Adapter that lets zustand's `persist` middleware write to the store. */
export const zustandStorage: StateStorage = {
  getItem: (name) => kv.getString(name) ?? null,
  setItem: (name, value) => kv.set(name, value),
  removeItem: (name) => kv.remove(name),
};

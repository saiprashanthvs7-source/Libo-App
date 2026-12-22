import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/**
 * MMKV is a synchronous key-value store (~30x faster than AsyncStorage), so
 * persisted state is ready on the first frame and the open-time logic never waits.
 * Notes themselves will move to encrypted SQLite in the journal phase.
 */
export const kv = createMMKV({ id: 'libo' });

/** Adapter that lets zustand's `persist` middleware write to MMKV. */
export const zustandStorage: StateStorage = {
  getItem: (name) => kv.getString(name) ?? null,
  setItem: (name, value) => kv.set(name, value),
  removeItem: (name) => {
    kv.remove(name);
  },
};

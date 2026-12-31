import { useEffect } from 'react';
import { AppState } from 'react-native';

import { backupNow } from './service';
import { useBackupStore } from './store';

/** Quietly back up the wall each time Libo goes to the background, if anything changed. */
export function useAutoBackup() {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'background' || !useBackupStore.getState().auto) return;
      backupNow(true).catch(() => {});
    });
    return () => sub.remove();
  }, []);
}

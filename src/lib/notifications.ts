import { Platform } from 'react-native';

/**
 * Libo's one daily "knock". expo-notifications is a native module, so it only
 * exists in a development or store build made after it was added; in older
 * builds (or Expo Go) every call quietly does nothing.
 */
type NotificationsModule = typeof import('expo-notifications');

let mod: NotificationsModule | null | undefined;
function load(): NotificationsModule | null {
  if (mod !== undefined) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('expo-notifications') as NotificationsModule;
    mod.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    mod = null;
  }
  return mod;
}

export const KNOCK_ID = 'libo-daily-knock';

export async function requestPermission(): Promise<boolean> {
  const N = load();
  if (!N || Platform.OS === 'web') return false;
  try {
    const current = await N.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await N.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

/** Schedule (or reschedule) the once-a-day knock. */
export async function scheduleKnock(hour: number, minute: number, name: string) {
  const N = load();
  if (!N || Platform.OS === 'web') return;
  try {
    await N.cancelScheduledNotificationAsync(KNOCK_ID).catch(() => {});
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync('knock', {
        name: 'Libo’s daily knock',
        importance: N.AndroidImportance.DEFAULT,
      });
    }
    await N.scheduleNotificationAsync({
      identifier: KNOCK_ID,
      content: {
        title: 'Libo',
        body: `Knock knock. How was today${name ? `, ${name}` : ''}? One line is enough.`,
        data: { url: '/compose/mood' },
      },
      trigger: {
        type: N.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: 'knock',
      },
    });
  } catch {
    // scheduling is best-effort
  }
}

export async function cancelKnock() {
  const N = load();
  if (!N) return;
  await N.cancelScheduledNotificationAsync(KNOCK_ID).catch(() => {});
}

/** Open the screen a tapped notification points to (e.g. straight to the editor). */
export function onNotificationTap(handler: (url: string) => void): () => void {
  const N = load();
  if (!N) return () => {};
  const sub = N.addNotificationResponseReceivedListener((r) => {
    const url = r.notification.request.content.data?.url;
    if (typeof url === 'string') handler(url);
  });
  return () => sub.remove();
}

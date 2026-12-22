import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * One place for every vibration in the app, so feel stays consistent and
 * we can respect a future "reduce haptics" setting in a single spot.
 */
const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

const run = (fn: () => Promise<void>) => {
  if (!enabled) return;
  fn().catch(() => {
    /* haptics are best-effort; never crash a screen over them */
  });
};

export const haptics = {
  /** Picking an option, moving a slider step. */
  select: () => run(() => Haptics.selectionAsync()),
  /** Pressing a primary button. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A soft beat, e.g. while a progress bar fills. */
  soft: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  /** Something lands: the heart pops, a checklist row completes. */
  pop: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** A finished moment: Day 1 lit, account saved. */
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};

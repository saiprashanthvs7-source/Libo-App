import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { colors, radius } from '@/theme';

import { AppText } from './AppText';

/** Dark snackbar with an optional action ("Note deleted · Undo"). Auto-hides. */
export function Toast({
  message,
  actionLabel,
  onAction,
  onHide,
  duration = 4500,
  bottom = 110,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onHide: () => void;
  duration?: number;
  bottom?: number;
}) {
  useEffect(() => {
    const t = setTimeout(onHide, duration);
    return () => clearTimeout(t);
  }, [onHide, duration]);

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.toast, { bottom }]}
      accessibilityLiveRegion="polite"
    >
      <AppText variant="label" color="white" style={styles.text}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={10}>
          <AppText variant="label" color="white" style={styles.action}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.black,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 12,
  },
  text: { flex: 1 },
  action: { textDecorationLine: 'underline' },
});

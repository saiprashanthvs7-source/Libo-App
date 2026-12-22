import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, PAGE_PADDING } from '@/theme';

/**
 * Bottom sheet built on Modal + Reanimated: slides up, dims the screen,
 * closes on backdrop tap or Android back. `tone="dark"` for Me time and stories.
 */
export function Sheet({
  visible,
  onClose,
  children,
  tone = 'light',
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  tone?: 'light' | 'dark';
}) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const t = useSharedValue(0);
  // Mount as soon as it should show; unmount only after the close animation.
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      t.value = withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) });
    } else if (mounted) {
      t.value = withTiming(0, { duration: 200 }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
  }, [visible, mounted, t]);

  const backdrop = useAnimatedStyle(() => ({ opacity: t.value * 0.45 }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.value) * 520 }] }));

  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <View style={styles.anchor} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.panel,
            tone === 'dark' && styles.dark,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            panel,
          ]}
          accessibilityViewIsModal
        >
          <View style={[styles.grabber, tone === 'dark' && styles.grabberDark]} />
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#000' },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PAGE_PADDING,
    paddingTop: 10,
  },
  dark: { backgroundColor: colors.blackRaised },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.lineSoft,
    marginBottom: 16,
  },
  grabberDark: { backgroundColor: colors.blackLine },
});

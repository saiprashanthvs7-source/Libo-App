import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText, CatLottie, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { PAGE_PADDING } from '@/theme';

/** Frames (30 fps) at which each tiny heart pops in paw-heart.json. */
const HEART_POP_MS = [6, 14, 22, 30, 38, 46].map((f) => Math.round((f / 30) * 1000));
const RISE_MS = 700;

/**
 * Splash promise: the paw rises from below, then the Lottie plays and a haptic
 * fires as each heart pops. The promise line fades in slowly underneath.
 */
export function WelcomeScreen() {
  const rise = useSharedValue(1);
  const playPop = useSoundEffect('heartPop', 0.5);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    rise.value = withSequence(
      withTiming(-0.04, { duration: RISE_MS, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 220, easing: Easing.inOut(Easing.quad) }),
    );
    const t = timers.current;
    HEART_POP_MS.forEach((ms, i) => {
      t.push(
        setTimeout(() => {
          if (i === 0) playPop();
          if (i === HEART_POP_MS.length - 1) haptics.pop();
          else haptics.soft();
        }, RISE_MS + ms),
      );
    });
    t.push(setTimeout(() => router.replace('/hello'), RISE_MS + 3600));
    return () => t.forEach(clearTimeout);
  }, [playPop, rise]);

  const pawStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rise.value * 420 }],
    opacity: rise.value > 0.9 ? 0 : 1,
  }));

  return (
    <Screen>
      <View style={styles.center}>
        <Animated.View style={pawStyle}>
          <CatLottie
            name="pawHeart"
            width={120}
            delay={RISE_MS}
            accessibilityLabel="A paw holding a heart"
          />
        </Animated.View>
        <Animated.View entering={FadeIn.duration(1400).delay(RISE_MS + 900)} style={styles.text}>
          <AppText variant="heading" align="center">
            What you write here stays between us.
          </AppText>
          <AppText variant="heading" align="center" color="inkQuiet">
            Always.
          </AppText>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingHorizontal: PAGE_PADDING,
  },
  text: { gap: 2, maxWidth: 300 },
});

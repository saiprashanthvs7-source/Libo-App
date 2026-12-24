import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { CatLottie, Screen, Typewriter } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { PAGE_PADDING } from '@/theme';

/** Frames (30 fps) at which each tiny heart pops in paw-heart.json. */
const HEART_POP_MS = [6, 14, 22, 30, 38, 46].map((f) => Math.round((f / 30) * 1000));
/** The paw takes two seconds to rise and settle; the words then type for about three. */
const RISE_MS = 2000;
const LINE_ONE = 'Write it down. Feel lighter tonight.';
const LINE_TWO = 'Only you and Libo will ever read it.';
const TYPE_SPEED = 3000 / ((LINE_ONE.length + LINE_TWO.length) / 2);

/**
 * Splash promise. The paw rises from below the screen edge and rests there, cropped
 * by the bottom. Hearts pop with soft haptics. Only once the paw is still does the
 * promise type itself out at the top, line by line.
 */
export function WelcomeScreen() {
  const { width, height } = useWindowDimensions();
  const rise = useSharedValue(1);
  const playPop = useSoundEffect('heartPop', 0.5);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [lineTwo, setLineTwo] = useState(false);
  const [typing, setTyping] = useState(false);

  const pawW = Math.min(230, width * 0.56);
  const pawH = (pawW * 660) / 300;

  useEffect(() => {
    rise.value = withSequence(
      withTiming(-0.05, { duration: RISE_MS - 450, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 450, easing: Easing.inOut(Easing.quad) }),
    );
    const t = timers.current;
    HEART_POP_MS.forEach((ms, i) => {
      t.push(
        setTimeout(
          () => {
            if (i === 0) playPop();
            if (i === HEART_POP_MS.length - 1) haptics.pop();
            else haptics.soft();
          },
          RISE_MS - 600 + ms,
        ),
      );
    });
    t.push(setTimeout(() => setTyping(true), RISE_MS));
    return () => t.forEach(clearTimeout);
  }, [playPop, rise]);

  const finish = () => {
    timers.current.push(setTimeout(() => router.replace('/hello'), 1300));
  };

  const pawStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rise.value * (pawH * 0.9) }],
  }));

  return (
    <Screen edges={['top']}>
      <View style={[styles.words, { paddingTop: Math.max(48, height * 0.1) }]}>
        {typing && (
          <Typewriter
            text={LINE_ONE}
            variant="titleBold"
            align="center"
            speed={TYPE_SPEED}
            onDone={() => setLineTwo(true)}
          />
        )}
        {lineTwo && (
          <Typewriter
            text={LINE_TWO}
            variant="titleBold"
            color="inkQuiet"
            align="center"
            speed={TYPE_SPEED * 2}
            step={1}
            onDone={finish}
          />
        )}
      </View>
      <Animated.View style={[styles.paw, { bottom: -pawH * 0.16 }, pawStyle]} pointerEvents="none">
        <CatLottie
          name="pawHeart"
          width={pawW}
          delay={RISE_MS - 600}
          accessibilityLabel="A paw holding a heart"
        />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  words: { paddingHorizontal: PAGE_PADDING + 8, gap: 4, alignItems: 'center' },
  paw: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});

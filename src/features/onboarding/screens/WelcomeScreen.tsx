import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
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
/** The paw takes two seconds to rise and settle; then the promise appears line by line. */
const RISE_MS = 2000;
/** One line at a time, each a soft fade and drift. The promise in ink, the privacy line quieter. */
const LINES: { text: string; quiet?: boolean }[] = [
  { text: 'Write it down.' },
  { text: 'Feel lighter tonight.' },
  { text: 'Only you and Libo', quiet: true },
  { text: 'will ever read it.', quiet: true },
];
const LINE_GAP_MS = 650;
const LINE_IN_MS = 900;
/** Time to read the whole promise once the last line has settled. */
const HOLD_MS = 1500;

/**
 * Splash promise. The paw rises from below the screen edge and rests there, cropped
 * by the bottom. Hearts pop with soft haptics. Only once the paw is still does the
 * promise appear at the top, one line at a time, each fading in softly.
 */
export function WelcomeScreen() {
  const { width, height } = useWindowDimensions();
  const rise = useSharedValue(1);
  const playPop = useSoundEffect('heartPop', 0.5);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [showing, setShowing] = useState(false);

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
    t.push(setTimeout(() => setShowing(true), RISE_MS));
    const lastIn = RISE_MS + (LINES.length - 1) * LINE_GAP_MS + LINE_IN_MS;
    t.push(setTimeout(() => router.replace('/hello'), lastIn + HOLD_MS));
    return () => t.forEach(clearTimeout);
  }, [playPop, rise]);

  const pawStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rise.value * (pawH * 0.9) }],
  }));

  return (
    <Screen edges={['top']}>
      <View style={[styles.words, { paddingTop: Math.max(48, height * 0.1) }]}>
        {showing &&
          LINES.map((l, i) => (
            <Animated.View
              key={l.text}
              entering={FadeInDown.duration(LINE_IN_MS)
                .delay(i * LINE_GAP_MS)
                .easing(Easing.out(Easing.cubic))}
            >
              <AppText
                variant="titleBold"
                align="center"
                color={l.quiet ? 'inkQuiet' : 'ink'}
                accessibilityRole={i === 0 ? 'header' : undefined}
              >
                {l.text}
              </AppText>
            </Animated.View>
          ))}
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
  words: { paddingHorizontal: PAGE_PADDING + 8, gap: 2, alignItems: 'center' },
  paw: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});

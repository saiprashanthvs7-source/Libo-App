import { memo, useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

type Props = {
  /** Corner radius of the surface it sits on; the sweep is clipped to it. */
  radius?: number;
  /** Light sweep on dark surfaces, dark sweep on light ones. */
  tone?: 'light' | 'dark';
  /** Peak opacity of the band. Keep it low: this is a hint, not a sparkle. */
  intensity?: number;
  /** Time for one pass, then a rest of `rest` ms. */
  duration?: number;
  rest?: number;
  delay?: number;
};

/**
 * A soft diagonal band of light that drifts across its parent every few seconds.
 * Drop it inside any rounded surface (a CTA, a card) as the last child.
 */
export const Shimmer = memo(function Shimmer({
  radius = 0,
  tone = 'light',
  intensity = 0.28,
  duration = 1400,
  rest = 2200,
  delay = 600,
}: Props) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);

  useEffect(() => {
    if (!w) return;
    x.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: rest }),
          withTiming(0, { duration: 0 }),
        ),
        -1,
      ),
    );
  }, [w, x, duration, rest, delay]);

  const band = Math.max(60, w * 0.45);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: -band + x.value * (w + band * 2) }, { skewX: '-20deg' }],
  }));
  const color = tone === 'light' ? '#FFFFFF' : '#111111';

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
    >
      {w > 0 && (
        <Animated.View style={[styles.band, { width: band }, style]}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="shimmer" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={color} stopOpacity={0} />
                <Stop offset="0.5" stopColor={color} stopOpacity={intensity} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#shimmer)" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});

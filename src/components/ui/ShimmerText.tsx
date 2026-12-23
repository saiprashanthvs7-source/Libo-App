import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { colors, type, type ColorToken, type TypeVariant } from '@/theme';

const Char = memo(function Char({
  char,
  at,
  clock,
  variant,
  color,
}: {
  char: string;
  at: number;
  clock: SharedValue<number>;
  variant: TypeVariant;
  color: ColorToken;
}) {
  const style = useAnimatedStyle(() => {
    // a soft bright band sweeps left to right; each letter brightens as it passes
    const d = Math.abs(clock.value * 1.6 - 0.3 - at);
    const glow = Math.max(0, 1 - d / 0.18);
    return { opacity: 0.38 + glow * 0.62 };
  });
  return (
    <Animated.Text style={[type[variant], { color: colors[color] }, style]}>
      {char === ' ' ? '\u00A0' : char}
    </Animated.Text>
  );
});

/**
 * One short line with a band of light running through it, like a loading label.
 * Keep it under ~40 characters; each letter is its own animated text.
 */
export const ShimmerText = memo(function ShimmerText({
  text,
  variant = 'label',
  color = 'ink',
  duration = 1600,
}: {
  text: string;
  variant?: TypeVariant;
  color?: ColorToken;
  duration?: number;
}) {
  const clock = useSharedValue(0);
  useEffect(() => {
    clock.value = 0;
    clock.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1);
  }, [clock, duration, text]);
  const chars = Array.from(text);
  return (
    <View style={styles.row} accessible accessibilityLabel={text} accessibilityLiveRegion="polite">
      {chars.map((c, i) => (
        <Char
          key={`${i}${c}`}
          char={c}
          at={i / Math.max(1, chars.length - 1)}
          clock={clock}
          variant={variant}
          color={color}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
});

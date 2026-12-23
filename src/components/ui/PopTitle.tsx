import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

import type { ColorToken, TypeVariant } from '@/theme';

import { AppText } from './AppText';

const Letter = memo(function Letter({
  char,
  delay,
  variant,
  color,
}: {
  char: string;
  delay: number;
  variant: TypeVariant;
  color?: ColorToken;
}) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withSpring(1, { damping: 9, stiffness: 180, mass: 0.6 }));
  }, [p, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, p.value * 1.6),
    transform: [{ translateY: (1 - p.value) * 18 }, { scale: 0.6 + p.value * 0.4 }],
  }));
  return (
    <Animated.View style={style}>
      <AppText variant={variant} color={color}>
        {char === ' ' ? '\u00A0' : char}
      </AppText>
    </Animated.View>
  );
});

/**
 * A short title whose letters spring up one after another. For one-word moments
 * like a paw name; long text should use Typewriter instead.
 */
export const PopTitle = memo(function PopTitle({
  text,
  delay = 0,
  stagger = 55,
  variant = 'hero',
  color,
}: {
  text: string;
  delay?: number;
  stagger?: number;
  variant?: TypeVariant;
  color?: ColorToken;
}) {
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel={text}>
      {Array.from(text).map((c, i) => (
        <Letter
          key={`${i}${c}`}
          char={c}
          delay={delay + i * stagger}
          variant={variant}
          color={color}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
});

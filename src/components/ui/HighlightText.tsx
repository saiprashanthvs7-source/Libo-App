import { memo, useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import type { ColorToken, TypeVariant } from '@/theme';

import { AppText } from './AppText';

/** Soft blue to lavender, like animate-ui's highlight (from-blue-100 to-purple-100). */
const FROM = '#DBEAFE';
const TO = '#F3E8FF';

/**
 * Text with a soft gradient highlight that sweeps in behind it from left to right,
 * like a marker stroke (after animate-ui's HighlightText). Change `key` to replay.
 */
export const HighlightText = memo(function HighlightText({
  text,
  delay = 0,
  duration = 900,
  variant = 'hero',
  color,
  from = FROM,
  to = TO,
}: {
  text: string;
  delay?: number;
  duration?: number;
  variant?: TypeVariant;
  color?: ColorToken;
  from?: string;
  to?: string;
}) {
  const reduce = useReducedMotion();
  const sweep = useSharedValue(reduce ? 1 : 0);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (reduce) return;
    sweep.value = withDelay(
      delay,
      withTiming(1, { duration, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
    );
  }, [sweep, delay, duration, reduce]);

  const bar = useAnimatedStyle(() => ({ width: size.w * sweep.value }));

  return (
    <View
      style={styles.wrap}
      onLayout={(e: LayoutChangeEvent) =>
        setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
      }
      accessible
      accessibilityRole="header"
      accessibilityLabel={text}
    >
      {size.w > 0 && (
        <Animated.View style={[styles.bar, bar]} pointerEvents="none">
          <Svg width={size.w} height={size.h}>
            <Defs>
              <LinearGradient id="hl" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={from} />
                <Stop offset="1" stopColor={to} />
              </LinearGradient>
            </Defs>
            <Rect width={size.w} height={size.h} fill="url(#hl)" />
          </Svg>
        </Animated.View>
      )}
      <AppText variant={variant} color={color} align="center" style={styles.text}>
        {text}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center', borderRadius: 8, overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  text: { paddingHorizontal: 8, paddingVertical: 2 },
});

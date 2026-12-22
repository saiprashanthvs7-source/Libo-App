import { memo, useCallback, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme';

const THUMB = 36;
const STEPS = 10;

const WORDS = [
  'Light as air',
  'Pretty light',
  'Mostly fine',
  'A little full',
  'Some weight',
  'Heavy-ish',
  'Heavy',
  'Really heavy',
  'Very heavy',
  'Too much',
];

/**
 * 1–10 slider. Drag runs on the UI thread; we only cross to JS when the step
 * changes, to fire one selection haptic per notch and update the label.
 */
export const HeavinessSlider = memo(function HeavinessSlider({
  value,
  onChange,
  onTouched,
}: {
  value: number;
  onChange: (v: number) => void;
  onTouched?: () => void;
}) {
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const start = useSharedValue(0);
  const step = useSharedValue(value);

  const usable = Math.max(1, width - THUMB);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidth(w);
    x.value = ((value - 1) / (STEPS - 1)) * (w - THUMB);
  };

  const commit = useCallback(
    (v: number) => {
      haptics.select();
      onChange(v);
    },
    [onChange],
  );
  const touched = useCallback(() => onTouched?.(), [onTouched]);

  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin(() => {
      start.value = x.value;
      runOnJS(touched)();
    })
    .onUpdate((e) => {
      const nx = Math.min(usable, Math.max(0, start.value + e.translationX));
      x.value = nx;
      const s = Math.round((nx / usable) * (STEPS - 1)) + 1;
      if (s !== step.value) {
        step.value = s;
        runOnJS(commit)(s);
      }
    })
    .onFinalize(() => {
      x.value = withSpring(((step.value - 1) / (STEPS - 1)) * usable, {
        damping: 20,
        stiffness: 260,
      });
    });

  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: x.value + THUMB / 2 }));

  return (
    <View style={styles.wrap}>
      <AppText variant="hero" align="center" accessibilityLiveRegion="polite">
        {WORDS[value - 1] ?? ''}
      </AppText>
      <AppText variant="bodySmall" color="inkQuiet" align="center">
        {`${value} / 10`}
      </AppText>
      <GestureDetector gesture={pan}>
        <View
          style={styles.hit}
          onLayout={onLayout}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="How heavy your head has felt"
          accessibilityValue={{ min: 1, max: 10, now: value }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            const next = e.nativeEvent.actionName === 'increment' ? value + 1 : value - 1;
            if (next < 1 || next > STEPS) return;
            x.value = ((next - 1) / (STEPS - 1)) * usable;
            step.value = next;
            onTouched?.();
            commit(next);
          }}
        >
          <View style={styles.track}>
            <Animated.View style={[styles.fill, fillStyle]} />
          </View>
          <Animated.View style={[styles.thumb, thumbStyle]} />
        </View>
      </GestureDetector>
      <View style={styles.ends}>
        <AppText variant="caption" color="inkQuiet">
          Light
        </AppText>
        <AppText variant="caption" color="inkQuiet">
          Heavy
        </AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 6, marginTop: 24 },
  hit: { height: 56, justifyContent: 'center', marginTop: 28 },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.lineSoft, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: colors.black },
  thumb: {
    position: 'absolute',
    left: 0,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.black,
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
});

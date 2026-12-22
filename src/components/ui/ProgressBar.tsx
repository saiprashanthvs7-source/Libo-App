import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, type ColorToken } from '@/theme';

export const ProgressBar = memo(function ProgressBar({
  value,
  track = 'lineSoft',
  fill = 'black',
  height = 6,
}: {
  value: number;
  track?: ColorToken;
  fill?: ColorToken;
  height?: number;
}) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withTiming(Math.max(0, Math.min(1, value)), { duration: 600 });
  }, [v, value]);
  const style = useAnimatedStyle(() => ({ width: `${v.value * 100}%` }));
  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: colors[track] }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    >
      <Animated.View
        style={[{ height, borderRadius: height / 2, backgroundColor: colors[fill] }, style]}
      />
    </View>
  );
});

const styles = StyleSheet.create({ track: { overflow: 'hidden', width: '100%' } });

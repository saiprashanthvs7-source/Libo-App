import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING } from '@/theme';

/** Back button + question progress track (290 × 6 in the Figma frames). */
export const TopBar = memo(function TopBar({
  onBack,
  progress,
}: {
  onBack?: () => void;
  progress?: number | null;
}) {
  const fill = useSharedValue(progress ?? 0);

  useEffect(() => {
    if (progress != null) fill.value = withTiming(progress, { duration: 450 });
  }, [fill, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          onPress={() => {
            haptics.select();
            onBack();
          }}
          style={styles.back}
        >
          <Icon name="back" size={20} />
        </Pressable>
      ) : (
        <View style={styles.backSpacer} />
      )}
      {progress != null && (
        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
        >
          <Animated.View style={[styles.fill, fillStyle]} />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: PAGE_PADDING,
    height: 48,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backSpacer: { width: 40, height: 40 },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.lineSoft,
    overflow: 'hidden',
  },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.black },
});

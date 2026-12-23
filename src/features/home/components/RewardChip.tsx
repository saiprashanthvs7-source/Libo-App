import { router } from 'expo-router';
import { memo, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Shimmer } from '@/components/ui';
import { PawImage } from '@/features/rewards/components/PawImage';
import { PAW_BY_ID } from '@/features/rewards/model/paws';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

/**
 * Paw count in the Home header. Small signs of life: a soft halo breathes behind it,
 * a faint band of light crosses it, and the paw gives a tiny wave every few seconds.
 * With a paw waiting to be collected, the halo glows warmer.
 */
export const RewardChip = memo(function RewardChip({
  count,
  waiting,
}: {
  count: number;
  waiting: boolean;
}) {
  const reduce = useReducedMotion();
  const halo = useSharedValue(0);
  const wave = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    halo.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    wave.value = withRepeat(
      withSequence(
        withDelay(3600, withTiming(-14, { duration: 120 })),
        withTiming(10, { duration: 140 }),
        withTiming(-6, { duration: 120 }),
        withTiming(0, { duration: 160 }),
      ),
      -1,
    );
  }, [halo, wave, reduce]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: (waiting ? 0.35 : 0.15) + halo.value * 0.3,
    transform: [{ scale: 1 + halo.value * (waiting ? 0.1 : 0.06) }],
  }));
  const pawStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wave.value}deg` }] }));

  return (
    <View>
      <Animated.View
        pointerEvents="none"
        style={[styles.halo, waiting && styles.haloWarm, haloStyle]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${count} paws collected${waiting ? ', a new paw is waiting' : ''}`}
        onPress={() => {
          haptics.select();
          router.push('/paws');
        }}
        style={styles.chip}
      >
        <Animated.View style={[styles.paw, pawStyle]}>
          <PawImage paw={PAW_BY_ID['high-five']} width={18} />
        </Animated.View>
        <AppText variant="label">{String(count)}</AppText>
        {waiting && <View style={styles.badge} />}
        <Shimmer radius={radius.pill} tone="dark" intensity={0.1} rest={3200} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  halo: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  haloWarm: { backgroundColor: colors.sparkle },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
    overflow: 'hidden',
  },
  paw: { transformOrigin: 'bottom' },
  badge: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.heart,
  },
});

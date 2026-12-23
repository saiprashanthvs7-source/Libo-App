import { forwardRef, memo, useEffect, useImperativeHandle } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import { colors } from '@/theme';

import { PAW_VECTORS } from '../model/pawVectors';
import type { PawDef } from '../model/paws';

const AnimatedG = Animated.createAnimatedComponent(G);

/** Little four-point stars around the paw: [x, y] as fractions of the hero box, size, delay. */
const SPARKS: [number, number, number, number][] = [
  [0.08, 0.2, 16, 0],
  [0.9, 0.12, 20, 500],
  [0.82, 0.42, 12, 1100],
  [0.14, 0.52, 11, 800],
  [0.5, 0.0, 14, 1500],
  [0.96, 0.66, 10, 300],
];

export type PawHeroHandle = {
  /** A happy hop when she collects it. */
  hop: () => void;
};

type Props = {
  paw: PawDef;
  /** Width of the paw art; the hero box is 3:4. */
  width: number;
  /** Wait before the paw rises from below. */
  delay?: number;
  /** Called when the paw has landed, for the sound, haptic and confetti. */
  onLanded?: () => void;
};

/**
 * The unlocked paw, alive. It rises from below with a springy overshoot, gives a little
 * high-five wiggle, then keeps breathing and swaying from the wrist. The toe beans catch
 * the light now and then, its own sparkles (zzz, notes, steam) bob, and a few stars twinkle
 * around it. Everything stops moving with Reduce Motion on.
 */
export const PawHero = memo(
  forwardRef<PawHeroHandle, Props>(function PawHero({ paw, width, delay = 150, onLanded }, ref) {
    const reduce = useReducedMotion();
    const v = PAW_VECTORS[paw.image];
    const height = (width * 4) / 3;

    const rise = useSharedValue(reduce ? 0 : 1);
    const tilt = useSharedValue(0);
    const sway = useSharedValue(0);
    const breathe = useSharedValue(0);
    const hop = useSharedValue(0);
    const glint = useSharedValue(0);
    const bob = useSharedValue(0);
    const sparkle = useSharedValue(0);

    useImperativeHandle(ref, () => ({
      hop: () => {
        hop.value = withSequence(
          withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
          withSpring(0, { damping: 6, stiffness: 220 }),
        );
        glint.value = withSequence(
          withTiming(1, { duration: 160 }),
          withTiming(0, { duration: 600 }),
        );
      },
    }));

    useEffect(() => {
      if (reduce) {
        onLanded?.();
        return;
      }
      const landAt = delay + 650;
      rise.value = withDelay(delay, withSpring(0, { damping: 11, stiffness: 90, mass: 0.9 }));
      // a quick high-five wiggle right after landing
      tilt.value = withDelay(
        landAt,
        withSequence(
          withTiming(-7, { duration: 140 }),
          withTiming(6, { duration: 160 }),
          withTiming(-3, { duration: 150 }),
          withTiming(0, { duration: 180 }),
        ),
      );
      sway.value = withDelay(
        landAt + 700,
        withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
      breathe.value = withDelay(
        landAt + 400,
        withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
      glint.value = withDelay(
        landAt + 200,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 260 }),
            withTiming(0, { duration: 520 }),
            withTiming(0, { duration: 2600 }),
          ),
          -1,
        ),
      );
      bob.value = withDelay(
        landAt,
        withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
      sparkle.value = withDelay(
        landAt - 150,
        withRepeat(withTiming(1, { duration: 2200, easing: Easing.linear }), -1),
      );
      const t = setTimeout(() => onLanded?.(), landAt);
      return () => clearTimeout(t);
      // one entrance per paw
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paw.id, reduce]);

    const pawStyle = useAnimatedStyle(() => ({
      transform: [
        { translateY: rise.value * height * 1.15 - hop.value * 26 },
        { rotate: `${tilt.value + (sway.value - 0.5) * 5}deg` },
        { scaleX: 1 + breathe.value * 0.012 + hop.value * 0.04 },
        { scaleY: 1 + breathe.value * 0.025 + hop.value * 0.06 },
      ],
    }));

    const padProps = useAnimatedProps(() => ({ opacity: glint.value * 0.45 }));
    const extraProps = useAnimatedProps(() => ({
      opacity: 0.55 + bob.value * 0.45,
      transform: [{ translateY: -bob.value * 5 }],
    }));

    const pads = v.paths.filter((p) => p.role === 'pad');
    const extras = v.paths.filter((p) => p.role === 'extra');

    return (
      <View style={{ width, height }}>
        <Animated.View style={[styles.fill, styles.pivot, pawStyle]}>
          <Svg
            width="100%"
            height="100%"
            viewBox={v.viewBox.join(' ')}
            preserveAspectRatio="xMidYMax meet"
            accessible
            accessibilityLabel={`${paw.name} paw`}
          >
            <G>
              {v.paths
                .filter((p) => p.role !== 'extra')
                .map((p, i) => (
                  <Path key={i} d={p.d} fill={p.fill} fillOpacity={p.opacity} />
                ))}
            </G>
            {/* the toe beans catch the light */}
            <AnimatedG animatedProps={padProps}>
              {pads.map((p, i) => (
                <Path key={i} d={p.d} fill={colors.white} />
              ))}
            </AnimatedG>
            {extras.length > 0 && (
              <AnimatedG animatedProps={extraProps}>
                {extras.map((p, i) => (
                  <Path key={i} d={p.d} fill={p.fill} fillOpacity={p.opacity} />
                ))}
              </AnimatedG>
            )}
          </Svg>
        </Animated.View>
        {!reduce &&
          SPARKS.map(([x, y, size, d], i) => (
            <Spark key={i} x={x * width} y={y * height} size={size} offset={d} clock={sparkle} />
          ))}
      </View>
    );
  }),
);

const Spark = memo(function Spark({
  x,
  y,
  size,
  offset,
  clock,
}: {
  x: number;
  y: number;
  size: number;
  offset: number;
  clock: SharedValue<number>;
}) {
  const phase = offset / 2200;
  const style = useAnimatedStyle(() => {
    const t = (clock.value + phase) % 1;
    // twinkle for the first 40% of each cycle, rest otherwise
    const k = t < 0.4 ? Math.sin((t / 0.4) * Math.PI) : 0;
    return { opacity: k, transform: [{ scale: 0.4 + k * 0.6 }, { rotate: `${t * 90}deg` }] };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.spark,
        { left: x - size / 2, top: y - size / 2, width: size, height: size },
        style,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 0c1 6.5 5.5 11 12 12-6.5 1-11 5.5-12 12-1-6.5-5.5-11-12-12C6.5 11 11 6.5 12 0z"
          fill={colors.sparkle}
        />
      </Svg>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  pivot: { transformOrigin: 'bottom' },
  spark: { position: 'absolute' },
});

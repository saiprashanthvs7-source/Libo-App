import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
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
import Svg, { Path } from 'react-native-svg';

import { STREAK_CAT } from './art/streakCat';

/** The art sits inside this part of the 1205 × 1024 canvas. */
const VB = { x: 110, y: 30, w: 870, h: 965 };
const VIEWBOX = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;
const BODY = '#252525';
const WHITE = '#FAFAF9';
/** Closed eyes: soft smiling lines across each eye. */
const SHUT_L = 'M322 574Q348 592 374 574';
const SHUT_R = 'M409 549Q434 566 459 549';

/** Wind streaks trailing behind her (she flies up and to the left). */
const STREAKS = [
  { x: 0.78, y: 0.7, w: 0.16, delay: 0 },
  { x: 0.84, y: 0.8, w: 0.11, delay: 450 },
  { x: 0.72, y: 0.9, w: 0.13, delay: 900 },
];

function Streak({ x, y, w, delay, size }: (typeof STREAKS)[number] & { size: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1),
    );
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.2 ? t.value / 0.2 : Math.max(0, 1 - (t.value - 0.2) / 0.8),
    transform: [{ translateX: t.value * size * 0.12 }, { translateY: t.value * size * 0.06 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.streak,
        { left: x * size, top: y * size, width: w * size, transform: [{ rotate: '24deg' }] },
        style,
      ]}
    />
  );
}

/**
 * Libo flying, holding on to a sheet that catches the wind (streak-cat.svg). The whole
 * cat floats on a slow bob and a gentle tilt like riding a breeze, blinks every few
 * seconds, and short wind streaks trail behind her. Only Views move, never the SVG.
 */
export const FlyingCat = memo(function FlyingCat({ size }: { size: number }) {
  const reduce = useReducedMotion();
  const bob = useSharedValue(0);
  const tilt = useSharedValue(0);
  const lid = useSharedValue(0);
  const h = size * (VB.h / VB.w);

  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.sin);
    bob.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1700, easing: ease }),
        withTiming(-1, { duration: 1700, easing: ease }),
      ),
      -1,
    );
    tilt.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2300, easing: ease }),
        withTiming(-1, { duration: 2300, easing: ease }),
      ),
      -1,
    );
    const shut = withTiming(1, { duration: 50 });
    const open = withDelay(120, withTiming(0, { duration: 70 }));
    lid.value = withDelay(
      900,
      withRepeat(
        withSequence(
          shut,
          open,
          withDelay(2600, shut),
          open,
          withDelay(150, shut),
          open,
          withDelay(3000, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );
  }, [bob, tilt, lid, reduce]);

  const fly = useAnimatedStyle(() => ({
    transform: [
      { translateY: bob.value * size * 0.025 },
      { translateX: tilt.value * size * 0.012 },
      { rotate: `${tilt.value * 2.5}deg` },
    ],
  }));
  const shutStyle = useAnimatedStyle(() => ({ opacity: lid.value }));

  const { paths } = STREAK_CAT;
  const eyeL = paths[8];
  const eyeR = paths[10];

  return (
    <View
      style={{ width: size, height: h }}
      accessible
      accessibilityLabel="Libo flying on the wind"
    >
      {!reduce && STREAKS.map((s, i) => <Streak key={i} {...s} size={size} />)}
      <Animated.View style={[StyleSheet.absoluteFill, fly]}>
        <Svg width="100%" height="100%" viewBox={VIEWBOX}>
          {paths.map((p, i) => (
            <Path key={i} d={p.d} fill={p.fill} />
          ))}
        </Svg>
        <Animated.View style={[StyleSheet.absoluteFill, shutStyle]} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox={VIEWBOX}>
            {eyeL && <Path d={eyeL.d} fill={BODY} />}
            {eyeR && <Path d={eyeR.d} fill={BODY} />}
            <Path d={SHUT_L} stroke={WHITE} strokeWidth={7} strokeLinecap="round" fill="none" />
            <Path d={SHUT_R} stroke={WHITE} strokeWidth={7} strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  streak: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },
});

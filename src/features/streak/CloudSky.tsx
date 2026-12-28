import { memo, useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/** A soft, puffy cloud drawn around a 200 × 90 box. */
const CLOUD =
  'M40 88C18 88 4 76 4 60C4 44 18 33 35 34C38 16 54 4 74 4C92 4 106 14 112 29C118 25 126 23 134 23C156 23 172 38 172 56C186 57 196 67 196 78C196 84 192 88 186 88Z';

type CloudDef = { top: number; w: number; dur: number; start: number; opacity: number };

/** Three layers: far clouds are small, faint and slow; near ones bigger and faster. */
const CLOUDS: CloudDef[] = [
  { top: 0.08, w: 0.34, dur: 46000, start: 0.15, opacity: 0.75 },
  { top: 0.2, w: 0.5, dur: 32000, start: 0.7, opacity: 0.95 },
  { top: 0.36, w: 0.26, dur: 58000, start: 0.45, opacity: 0.6 },
  { top: 0.55, w: 0.42, dur: 38000, start: 0.05, opacity: 0.85 },
  { top: 0.72, w: 0.3, dur: 52000, start: 0.85, opacity: 0.65 },
  { top: 0.86, w: 0.56, dur: 28000, start: 0.35, opacity: 0.95 },
];

function Cloud({ def, width, height }: { def: CloudDef; width: number; height: number }) {
  const reduce = useReducedMotion();
  const w = def.w * width;
  const span = width + w;
  const t = useSharedValue(def.start);
  useEffect(() => {
    if (reduce) return;
    // drift from wherever it starts across the screen, then loop forever
    t.value = withTiming(1, { duration: def.dur * (1 - def.start), easing: Easing.linear }, () => {
      t.value = 0;
      t.value = withRepeat(withTiming(1, { duration: def.dur, easing: Easing.linear }), -1);
    });
  }, [t, def, reduce]);
  // clouds drift left to right: the wind that carries Libo
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: -w + t.value * span }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: def.top * height,
          width: w,
          height: w * 0.46,
          opacity: def.opacity,
        },
        style,
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 200 92">
        <Path d={CLOUD} fill="#FFFFFF" />
      </Svg>
    </Animated.View>
  );
}

/** Pale sky with white clouds drifting by at different depths. */
export const CloudSky = memo(function CloudSky() {
  const { width, height } = useWindowDimensions();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D6E4EE" />
            <Stop offset="0.6" stopColor="#E9EFF3" />
            <Stop offset="1" stopColor="#F3F4F6" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg>
      {CLOUDS.map((c, i) => (
        <Cloud key={i} def={c} width={width} height={height} />
      ))}
    </View>
  );
});

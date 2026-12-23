import { Image } from 'expo-image';
import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { images } from '@/constants/assets';
import { colors } from '@/theme';

/** cat-home-peek.png is 899 × 585. */
const ART_RATIO = 585 / 899;
/** Eye whites measured on the PNG, as fractions of its size: [centre x, centre y, width, height]. */
const EYES: [number, number, number, number][] = [
  [0.365, 0.722, 0.19, 0.292],
  [0.639, 0.725, 0.19, 0.292],
];
/** Where the paws rest, as a fraction of the cat's height. The ledge's lip sits here. */
const LEDGE_TOP = 0.6;

type Props = {
  /** Width of the cat art. */
  width: number;
  /** Full screen width, for the ledge. */
  screenWidth: number;
};

/**
 * Libo hanging over the top of Home, holding on to a soft ledge that spans the screen.
 * The ledge sits behind the cat, so the paws grip its lip. A light shadow under the chin
 * grounds it. Libo blinks every six to eight seconds (eyelids drawn over the PNG).
 */
export const HomeCat = memo(function HomeCat({ width, screenWidth }: Props) {
  const height = width * ART_RATIO;
  const ledgeTop = height * LEDGE_TOP;
  const ledgeH = height - ledgeTop + 34;
  return (
    <View style={{ width: screenWidth, height: height + 34 }} pointerEvents="none">
      <View style={[styles.ledge, { top: ledgeTop, height: ledgeH }]}>
        <Ledge width={screenWidth} height={ledgeH} />
      </View>
      <View style={[styles.cat, { left: (screenWidth - width) / 2, width, height }]}>
        <Image
          source={images.home.catPeek}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          accessibilityLabel="Libo holding on to the top of your wall"
        />
        <Blink width={width} height={height} />
      </View>
    </View>
  );
});

/** The ledge: a wide band with a rounded lip on top and a gently curved lower edge. */
function Ledge({ width: w, height: h }: { width: number; height: number }) {
  const lip = 12;
  const sag = 26;
  const body = `M0 ${lip / 2} H${w} V${h - sag} Q${w / 2} ${h - sag * 2.1} 0 ${h - sag} Z`;
  return (
    <Svg width={w} height={h}>
      <Defs>
        <LinearGradient id="ledgeBody" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.surface} stopOpacity={1} />
          <Stop offset="1" stopColor={colors.surfaceMuted} stopOpacity={1} />
        </LinearGradient>
        <RadialGradient id="chin" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colors.black} stopOpacity={0.1} />
          <Stop offset="1" stopColor={colors.black} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d={body} fill="url(#ledgeBody)" />
      {/* the lip the paws hold */}
      <Rect x={0} y={0} width={w} height={lip} rx={lip / 2} fill={colors.lineSoft} />
      <Rect x={0} y={lip - 2} width={w} height={2} fill={colors.divider} />
      {/* soft shadow under Libo's chin */}
      <Ellipse cx={w / 2} cy={h - sag * 1.75} rx={w * 0.2} ry={10} fill="url(#chin)" />
    </Svg>
  );
}

/** Black eyelids that drop over both eyes for a quick blink, then lift. */
function Blink({ width, height }: { width: number; height: number }) {
  const reduce = useReducedMotion();
  const lid = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const blink = (first: boolean) => {
      t = setTimeout(
        () => {
          const twice = Math.random() < 0.25;
          const one = [
            withTiming(1, { duration: 90, easing: Easing.in(Easing.quad) }),
            withTiming(0, { duration: 140, easing: Easing.out(Easing.quad) }),
          ] as const;
          lid.value = twice
            ? withSequence(
                one[0],
                one[1],
                withDelay(90, withTiming(1, { duration: 90 })),
                withTiming(0, { duration: 140 }),
              )
            : withSequence(one[0], one[1]);
          blink(false);
        },
        first ? 1500 : 6000 + Math.random() * 2000,
      );
    };
    blink(true);
    return () => clearTimeout(t);
  }, [lid, reduce]);

  const lidStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: lid.value }] }));
  // a soft closed-eye curve shows only while the lids are down
  const shutStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, (lid.value - 0.75) * 4) }));

  return (
    <>
      {EYES.map(([cx, cy, ew, eh], i) => {
        const w = width * ew * 1.03;
        const h = height * eh * 1.03;
        return (
          <Animated.View
            key={i}
            style={[
              styles.lid,
              {
                left: width * cx - w / 2,
                top: height * cy - h / 2,
                width: w,
                height: h,
                borderRadius: w / 2,
              },
              lidStyle,
            ]}
          />
        );
      })}
      {EYES.map(([cx, cy, ew], i) => {
        const w = width * ew * 0.62;
        return (
          <Animated.View
            key={`shut${i}`}
            style={[
              styles.shut,
              { left: width * cx - w / 2, top: height * cy, width: w },
              shutStyle,
            ]}
          >
            <Svg width={w} height={w * 0.3} viewBox="0 0 30 9">
              <Path
                d="M2 2q13 10 26 0"
                stroke={colors.white}
                strokeWidth={2.6}
                strokeLinecap="round"
                fill="none"
              />
            </Svg>
          </Animated.View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  ledge: { position: 'absolute', left: 0, right: 0 },
  cat: { position: 'absolute', top: 0 },
  lid: { position: 'absolute', backgroundColor: colors.black, transformOrigin: 'top' },
  shut: { position: 'absolute' },
});

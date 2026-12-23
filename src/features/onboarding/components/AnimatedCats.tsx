import { memo, useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { HELLO_CAT } from '../art/helloCat';
import { ME_TIME_CAT } from '../art/meTimeCat';

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

type P = { d: string; fill: string; opacity?: number };
const draw = (p: P, key: string | number) => (
  <Path key={key} d={p.d} fill={p.fill} fillOpacity={p.opacity} />
);

/** A rotation about (cx, cy), as an SVG transform array for animated props. */
function spin(deg: number, cx: number, cy: number) {
  'worklet';
  return [
    { translateX: cx },
    { translateY: cy },
    { rotate: `${deg}deg` },
    { translateX: -cx },
    { translateY: -cy },
  ];
}

/** Repeating blink: lids drop for ~200 ms every few seconds, sometimes twice. */
function useBlink(reduce: boolean) {
  const lid = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    const close = withTiming(1, { duration: 90, easing: Easing.in(Easing.quad) });
    const open = withTiming(0, { duration: 130, easing: Easing.out(Easing.quad) });
    lid.value = withDelay(
      900,
      withRepeat(
        withSequence(
          close,
          open,
          withDelay(2600, close),
          open,
          withDelay(120, close),
          open,
          withDelay(3200, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );
  }, [lid, reduce]);
  return lid;
}

/** A slow back-and-forth from -1 to 1. */
function useSway(reduce: boolean, duration: number, delay = 0) {
  const v = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    v.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }),
          withTiming(-1, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
  }, [v, reduce, duration, delay]);
  return v;
}

/** One eyelid: a dark rect that grows down inside the eye's own shape. */
function Lid({
  id,
  eye,
  box,
  color,
  lid,
}: {
  id: string;
  eye: string;
  box: [number, number, number, number];
  color: string;
  lid: SharedValue<number>;
}) {
  const [x, y, w, h] = box;
  const props = useAnimatedProps(() => ({ height: h * lid.value }));
  return (
    <>
      <Defs>
        <ClipPath id={id}>
          <Path d={eye} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${id})`}>
        <AnimatedRect x={x} y={y} width={w} animatedProps={props} fill={color} />
      </G>
    </>
  );
}

/**
 * "Hi, I'm Libo": the sitting cat from hi-i-am-libo.svg, alive. Libo blinks, wags its
 * tail from the base, glances down at you every few seconds, and the little "hi" lines
 * by its raised paw flicker.
 */
export const HelloCat = memo(function HelloCat({ width }: { width: number }) {
  const reduce = useReducedMotion();
  const { viewBox, paths } = HELLO_CAT;
  const [, , vw, vh] = viewBox;
  const lid = useBlink(reduce);
  const wag = useSway(reduce, 1400);
  const look = useSharedValue(0);
  const hi = useSharedValue(1);

  useEffect(() => {
    if (reduce) return;
    // glance down at you, hold, look back up
    look.value = withDelay(
      1600,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }),
          withDelay(1800, withTiming(0, { duration: 480, easing: Easing.inOut(Easing.cubic) })),
          withDelay(2600, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );
    hi.value = withRepeat(
      withSequence(withTiming(0.25, { duration: 500 }), withTiming(1, { duration: 500 })),
      -1,
    );
  }, [look, hi, reduce]);

  // the tail is clipped out of the body and turned about its base
  const tailProps = useAnimatedProps(() => ({ transform: spin(wag.value * 7, 100, 495) }));
  const pupilProps = useAnimatedProps(() => ({
    transform: [{ translateX: -13 * look.value }, { translateY: 46 * look.value }],
  }));
  const hiProps = useAnimatedProps(() => ({ opacity: hi.value }));

  const body = paths[0];
  const pupils = [paths[5], paths[7]];
  const wave = [paths[10], paths[11], paths[12]];
  const rest = paths.filter((_, i) => ![0, 5, 7, 10, 11, 12].includes(i));

  return (
    <View
      style={{ width, height: (width * vh) / vw }}
      accessible
      accessibilityLabel="Libo waving hello"
    >
      <Svg width="100%" height="100%" viewBox={viewBox.join(' ')}>
        <Defs>
          <ClipPath id="helloBody">
            <Rect x={96} y={0} width={vw} height={vh} />
            <Rect x={0} y={0} width={vw} height={300} />
          </ClipPath>
          <ClipPath id="helloTail">
            <Rect x={0} y={300} width={98} height={vh} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#helloBody)">{draw(body, 'b')}</G>
        <AnimatedG animatedProps={tailProps}>
          <G clipPath="url(#helloTail)">{draw(body, 't')}</G>
        </AnimatedG>
        {rest.map((p, i) => draw(p, i))}
        <AnimatedG animatedProps={pupilProps}>{pupils.map((p, i) => draw(p, `p${i}`))}</AnimatedG>
        <Lid id="lidL" eye={paths[4].d} box={[165, 118, 84, 84]} color={body.fill} lid={lid} />
        <Lid id="lidR" eye={paths[6].d} box={[244, 97, 82, 82]} color={body.fill} lid={lid} />
        <AnimatedG animatedProps={hiProps}>{wave.map((p, i) => draw(p, `w${i}`))}</AnimatedG>
      </Svg>
    </View>
  );
});

/** A small eighth note, drawn around (0, 0). */
const NOTE = 'M3 0a4.5 3.4 -20 1 1 -8.6 2.6a4.5 3.4 -20 1 1 8.6 -2.6zM3 0V-17l8 3';

function Note({
  x,
  y,
  delay,
  clock,
}: {
  x: number;
  y: number;
  delay: number;
  clock: SharedValue<number>;
}) {
  const props = useAnimatedProps(() => {
    const t = (clock.value + delay) % 1;
    // rise, fade in quickly, drift, then fade out
    const o = t < 0.15 ? t / 0.15 : t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
    return {
      opacity: o,
      transform: [
        { translateX: x + Math.sin(t * Math.PI * 2) * 4 },
        { translateY: y - t * 34 },
        { rotate: `${-8 + t * 16}deg` },
      ],
    };
  });
  return (
    <AnimatedG animatedProps={props}>
      <Path d={NOTE} fill="#8C8B8B" stroke="#8C8B8B" strokeWidth={1.8} strokeLinecap="round" />
    </AnimatedG>
  );
}

/**
 * Me time explainer cat (me-time-cat.svg) listening to music on its stool: its cheek
 * whiskers sway, its tail drifts slowly, and little music notes rise from the headphones
 * and fade away.
 */
export const MeTimeCat = memo(function MeTimeCat({ width }: { width: number }) {
  const reduce = useReducedMotion();
  const { viewBox, paths } = ME_TIME_CAT;
  const [, , vw, vh] = viewBox;
  const top = 56; // headroom for the notes
  const tail = useSway(reduce, 3600);
  const whisk = useSway(reduce, 2400, 400);
  const clock = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    clock.value = withRepeat(withTiming(1, { duration: 3600, easing: Easing.linear }), -1);
  }, [clock, reduce]);

  const tailProps = useAnimatedProps(() => ({ transform: spin(tail.value * 4, 183, 240) }));
  const leftWhisk = useAnimatedProps(() => ({ transform: spin(whisk.value * 5, 34, 104) }));
  const rightWhisk = useAnimatedProps(() => ({ transform: spin(-whisk.value * 5, 162, 80) }));

  const body = paths[0];
  const right = paths[24];
  const rest = paths.filter((_, i) => ![0, 24, 28, 29].includes(i));
  // everything outside the tail, for the static body
  const notTail = `M-10 -10H${vw + 10}V${vh + 10}H-10Z M186 214L230 214L230 330L158 330L160 292L176 270L178 236Z`;

  return (
    <View
      style={{ width, height: (width * (vh + top)) / vw }}
      accessible
      accessibilityLabel="Libo listening to music"
    >
      <Svg width="100%" height="100%" viewBox={`0 ${-top} ${vw} ${vh + top}`}>
        <Defs>
          <ClipPath id="mtBody">
            <Path d={notTail} clipRule="evenodd" />
          </ClipPath>
          <ClipPath id="mtTail">
            <Path d="M186 214L230 214L230 330L158 330L160 292L176 270L178 236Z" />
          </ClipPath>
          <ClipPath id="mtWhiskR">
            <Rect x={163} y={0} width={60} height={vh} />
          </ClipPath>
          <ClipPath id="mtPhones">
            <Rect x={0} y={0} width={163} height={vh} />
          </ClipPath>
        </Defs>
        <AnimatedG animatedProps={tailProps}>
          <G clipPath="url(#mtTail)">{draw(body, 't')}</G>
        </AnimatedG>
        <G clipPath="url(#mtBody)">{draw(body, 'b')}</G>
        {rest.map((p, i) => draw(p, i))}
        <G clipPath="url(#mtPhones)">{draw(right, 'r')}</G>
        <AnimatedG animatedProps={rightWhisk}>
          <G clipPath="url(#mtWhiskR)">{draw(right, 'rw')}</G>
        </AnimatedG>
        <AnimatedG animatedProps={leftWhisk}>
          {draw(paths[28], 'l1')}
          {draw(paths[29], 'l2')}
        </AnimatedG>
        {!reduce && (
          <>
            <Note x={48} y={10} delay={0} clock={clock} />
            <Note x={104} y={-4} delay={0.33} clock={clock} />
            <Note x={160} y={12} delay={0.66} clock={clock} />
          </>
        )}
      </Svg>
    </View>
  );
});

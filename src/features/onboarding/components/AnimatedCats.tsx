import { memo, useEffect, type ReactNode } from 'react';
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
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

import { HELLO_CAT } from '../art/helloCat';
import { ME_TIME_CAT } from '../art/meTimeCat';

/*
 * Every moving part is its own full-size SVG layer inside an Animated.View, and only
 * the View moves (rotate, translate, opacity). Nothing animates inside the SVG itself,
 * which on Android could leave parts of the cat blank after the first frames.
 */

type P = { d: string; fill: string; opacity?: number };
const draw = (p: P, key: string | number) => (
  <Path key={key} d={p.d} fill={p.fill} fillOpacity={p.opacity} />
);

/** One full-size layer with the art's own viewBox. */
function Layer({
  viewBox,
  style,
  children,
}: {
  viewBox: string;
  style?: ReturnType<typeof useAnimatedStyle>;
  children: ReactNode;
}) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={viewBox}>
        {children}
      </Svg>
    </Animated.View>
  );
}

/** Repeating blink: 0 open, 1 shut, for ~150 ms every few seconds, sometimes twice. */
function useBlink(reduce: boolean) {
  const lid = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    const shut = withTiming(1, { duration: 40 });
    const open = withDelay(130, withTiming(0, { duration: 60 }));
    lid.value = withDelay(
      1200,
      withRepeat(
        withSequence(
          shut,
          open,
          withDelay(2800, shut),
          open,
          withDelay(160, shut),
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

/** A rotation about an art-space point (px, py), for a layer `s` px per art unit. */
function useTurn(v: SharedValue<number>, deg: number, px: number, py: number, s: number) {
  return useAnimatedStyle(() => ({
    transformOrigin: [px * s, py * s, 0],
    transform: [{ rotate: `${v.value * deg}deg` }],
  }));
}

// ── Hello cat ────────────────────────────────────────────────────────────────

/** The tail, cut along the body's left edge so it can swing from its root. */
const HELLO_EDGE = 'M118 536L118 492L97 462L89 432L92 402L100 370L110 330L112 300L0 300L0 536Z';
/** The tail layer sits under the body and reaches a little past the cut, so no seam shows. */
const HELLO_TAIL = 'M123 536L123 490L102 461L94 432L97 402L105 370L115 330L117 300L0 300L0 536Z';
const HELLO_REST = `M-10 -10H470V550H-10Z ${HELLO_EDGE}`;
/** Closed eyes: soft smiling lines, like the Me time cat. */
const HELLO_SHUT_L = 'M183 162Q207 180 231 162';
const HELLO_SHUT_R = 'M261 139Q285 157 309 139';

/**
 * "Hi, I'm Libo" (hi-i-am-libo.svg), alive: Libo blinks, wags its tail from the root,
 * glances down at you every few seconds, and the little "hi" lines by its paw flicker.
 */
export const HelloCat = memo(function HelloCat({ width }: { width: number }) {
  const reduce = useReducedMotion();
  const { viewBox, paths } = HELLO_CAT;
  const [, , vw, vh] = viewBox;
  const vb = viewBox.join(' ');
  const s = width / vw;
  const lid = useBlink(reduce);
  const wag = useSway(reduce, 1300);
  const look = useSharedValue(0);
  const hi = useSharedValue(1);

  useEffect(() => {
    if (reduce) return;
    // glance down at you, hold, look back up
    look.value = withDelay(
      1800,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }),
          withDelay(1700, withTiming(0, { duration: 450, easing: Easing.inOut(Easing.cubic) })),
          withDelay(2600, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );
    hi.value = withRepeat(
      withSequence(withTiming(0.2, { duration: 520 }), withTiming(1, { duration: 520 })),
      -1,
    );
  }, [look, hi, reduce]);

  const tail = useTurn(wag, 6, 112, 512, s);
  const pupils = useAnimatedStyle(() => ({
    transform: [{ translateX: -18 * s * look.value }, { translateY: 40 * s * look.value }],
  }));
  const shut = useAnimatedStyle(() => ({ opacity: lid.value }));
  const wave = useAnimatedStyle(() => ({ opacity: hi.value }));

  const body = paths[0];
  const eyeL = paths[4];
  const eyeR = paths[6];
  const still = paths.filter((_, i) => ![0, 5, 7, 10, 11, 12].includes(i));

  return (
    <View
      style={{ width, height: width * (vh / vw) }}
      accessible
      accessibilityLabel="Libo waving hello"
    >
      <Layer viewBox={vb} style={tail}>
        <Defs>
          <ClipPath id="hcTail">
            <Path d={HELLO_TAIL} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#hcTail)">{draw(body, 't')}</G>
      </Layer>
      <Layer viewBox={vb}>
        <Defs>
          <ClipPath id="hcBody">
            <Path d={HELLO_REST} clipRule="evenodd" />
          </ClipPath>
        </Defs>
        <G clipPath="url(#hcBody)">{draw(body, 'b')}</G>
        {still.map((p, i) => draw(p, i))}
      </Layer>
      <Layer viewBox={vb} style={pupils}>
        {draw(paths[5], 'pl')}
        {draw(paths[7], 'pr')}
      </Layer>
      <Layer viewBox={vb} style={shut}>
        <Path d={eyeL.d} fill={body.fill} />
        <Path d={eyeR.d} fill={body.fill} />
        <Path
          d={HELLO_SHUT_L}
          stroke={eyeL.fill}
          fill="none"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <Path
          d={HELLO_SHUT_R}
          stroke={eyeR.fill}
          fill="none"
          strokeWidth={5}
          strokeLinecap="round"
        />
      </Layer>
      <Layer viewBox={vb} style={wave}>
        {paths.filter((_, i) => i >= 10 && i <= 12).map((p, i) => draw(p, i))}
      </Layer>
    </View>
  );
});

// ── Me time cat ──────────────────────────────────────────────────────────────

/** A small eighth note, drawn around (0, 0). */
const NOTE = 'M3 0a4.5 3.4 -20 1 1 -8.6 2.6a4.5 3.4 -20 1 1 8.6 -2.6zM3 0V-17l8 3';
const ME_EDGE = 'M186 214L230 214L230 330L158 330L160 292L176 270L178 236Z';
const ME_TAIL = 'M182 214L230 214L230 330L154 330L156 292L172 270L174 236Z';
const ME_REST = `M-10 -10H232V460H-10Z ${ME_EDGE}`;
const HEADROOM = 56;

/** One note: rises from the headphones, drifts, fades. `t` is a 0..1 clock. */
function Note({
  x,
  y,
  offset,
  clock,
  s,
}: {
  x: number;
  y: number;
  offset: number;
  clock: SharedValue<number>;
  s: number;
}) {
  const style = useAnimatedStyle(() => {
    const t = (clock.value + offset) % 1;
    const o = t < 0.15 ? t / 0.15 : t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
    return {
      opacity: o,
      transform: [
        { translateX: (x - 12 + Math.sin(t * Math.PI * 2) * 4) * s },
        { translateY: (y + HEADROOM - 24 - t * 34) * s },
        { rotate: `${-8 + t * 16}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', width: 24 * s, height: 30 * s }, style]}
      pointerEvents="none"
    >
      <Svg width="100%" height="100%" viewBox="-12 -24 24 30">
        <Path d={NOTE} fill="#8C8B8B" stroke="#8C8B8B" strokeWidth={1.8} strokeLinecap="round" />
      </Svg>
    </Animated.View>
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
  const vb = `0 ${-HEADROOM} ${vw} ${vh + HEADROOM}`;
  const s = width / vw;
  const tailSway = useSway(reduce, 3600);
  const whisk = useSway(reduce, 2400, 400);
  const clock = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    clock.value = withRepeat(withTiming(1, { duration: 3600, easing: Easing.linear }), -1);
  }, [clock, reduce]);

  const tail = useTurn(tailSway, 4, 183, 240 + HEADROOM, s);
  const leftWhisk = useTurn(whisk, 5, 34, 104 + HEADROOM, s);
  const rightWhisk = useTurn(whisk, -5, 162, 80 + HEADROOM, s);

  const body = paths[0];
  // The eyes and smile are holes in the body; fill them so they stay white on any
  // background instead of showing the grey screen through.
  const holes = body.d.split(/(?=M)/).filter((sp) => /^M(98\.9|106\.4|127\.4)/.test(sp));
  const phones = paths[23];
  const still = paths.filter((_, i) => ![0, 23, 27, 28].includes(i));

  return (
    <View
      style={{ width, height: width * ((vh + HEADROOM) / vw) }}
      accessible
      accessibilityLabel="Libo listening to music"
    >
      <Layer viewBox={vb} style={tail}>
        <Defs>
          <ClipPath id="mtTail">
            <Path d={ME_TAIL} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#mtTail)">{draw(body, 't')}</G>
      </Layer>
      <Layer viewBox={vb}>
        <Defs>
          <ClipPath id="mtBody">
            <Path d={ME_REST} clipRule="evenodd" />
          </ClipPath>
          <ClipPath id="mtPhones">
            <Path d={`M0 0H163V${vh}H0Z`} />
          </ClipPath>
        </Defs>
        {holes.map((d, i) => (
          <Path key={`h${i}`} d={d} fill="#FCFCFC" />
        ))}
        <G clipPath="url(#mtBody)">{draw(body, 'b')}</G>
        {still.map((p, i) => draw(p, i))}
        <G clipPath="url(#mtPhones)">{draw(phones, 'ph')}</G>
      </Layer>
      <Layer viewBox={vb} style={rightWhisk}>
        <Defs>
          <ClipPath id="mtWhiskR">
            <Path d={`M163 0H230V${vh}H163Z`} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#mtWhiskR)">{draw(phones, 'rw')}</G>
      </Layer>
      <Layer viewBox={vb} style={leftWhisk}>
        {draw(paths[27], 'l1')}
        {draw(paths[28], 'l2')}
      </Layer>
      {!reduce && (
        <>
          <Note x={48} y={10} offset={0} clock={clock} s={s} />
          <Note x={104} y={-4} offset={0.33} clock={clock} s={s} />
          <Note x={160} y={12} offset={0.66} clock={clock} s={s} />
        </>
      )}
    </View>
  );
});

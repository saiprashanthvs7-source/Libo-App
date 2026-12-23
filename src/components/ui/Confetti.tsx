import { memo, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/**
 * Confetti in the style of Magic UI's "Custom Shapes" example (canvas-confetti):
 * triangles, squares, coins and little trees burst out in every direction from one
 * point with no gravity, slow down, tumble and fade within about a second. Three
 * shots, 100 ms apart, each with 30 big shapes, 5 more and 15 small dots.
 */

/** canvas-confetti's default palette, as in the Magic UI example. */
const COLORS = ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff'];
const TICKS = 60;
const DECAY = 0.96;
const START_VELOCITY = 20;
/** canvas-confetti moves in device pixels per frame; this maps it to points on a phone. */
const PX = 0.62;
const SHOT_DELAYS = [0, 100, 200];
const DURATION = 1100;

type Shape = 'triangle' | 'square' | 'coin' | 'tree' | 'dot';

type Piece = {
  shape: Shape;
  color: string;
  size: number;
  angle: number;
  velocity: number;
  spin: number;
  tilt: number;
  wobble: number;
  delay: number;
};

function rng(seed: number) {
  let s = seed % 2147483647 || 7;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function makeBurst(seed: number): Piece[] {
  const r = rng(seed);
  const pieces: Piece[] = [];
  const shapes: Shape[] = ['triangle', 'square', 'coin', 'tree'];
  const add = (n: number, big: boolean, delay: number) => {
    for (let i = 0; i < n; i++) {
      pieces.push({
        shape: big ? (shapes[Math.floor(r() * shapes.length)] ?? 'square') : 'dot',
        color: COLORS[Math.floor(r() * COLORS.length)] ?? COLORS[0]!,
        size: big ? 11 + r() * 4 : 6 + r() * 2,
        angle: r() * Math.PI * 2,
        // canvas-confetti: startVelocity * 0.5 + random * startVelocity
        velocity: (START_VELOCITY * 0.5 + r() * START_VELOCITY) * PX,
        spin: (r() - 0.5) * 900,
        tilt: 4 + r() * 8,
        wobble: r() * Math.PI * 2,
        delay,
      });
    }
  };
  for (const d of SHOT_DELAYS) {
    add(30, true, d);
    add(5, true, d);
    add(15, false, d);
  }
  return pieces;
}

const newSeed = () => Math.floor(Math.random() * 1e9) + 1;

/** How far a piece has travelled after `t` (0–1) of its life, in multiples of its velocity. */
const travel = (t: number) => {
  'worklet';
  return (1 - Math.pow(DECAY, TICKS * t)) / (1 - DECAY);
};

const Bit = memo(function Bit({
  p,
  ox,
  oy,
  clock,
}: {
  p: Piece;
  ox: number;
  oy: number;
  clock: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const local = Math.max(0, Math.min(1, (clock.value * (DURATION + 200) - p.delay) / DURATION));
    const d = travel(local) * p.velocity;
    const x = Math.cos(p.angle) * d + Math.sin(p.wobble + local * 12) * 3;
    const y = Math.sin(p.angle) * d;
    return {
      opacity: local === 0 ? 0 : 1 - local,
      transform: [
        { translateX: ox + x - p.size / 2 },
        { translateY: oy + y - p.size / 2 },
        { rotate: `${p.spin * local}deg` },
        // the paper tumbles: squash on one axis like canvas-confetti's tilt
        { scaleY: Math.cos(p.wobble + local * p.tilt) },
      ],
    };
  });
  return <Animated.View style={[styles.piece, shapeStyle(p), style]} />;
});

function shapeStyle(p: Piece) {
  const s = p.size;
  switch (p.shape) {
    case 'coin':
    case 'dot':
      return { width: s, height: s, borderRadius: s / 2, backgroundColor: p.color };
    case 'square':
      return { width: s, height: s, backgroundColor: p.color };
    case 'triangle':
    case 'tree':
      return {
        width: 0,
        height: 0,
        borderLeftWidth: s / 2,
        borderRightWidth: s / 2,
        borderBottomWidth: s,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: p.color,
      };
  }
}

/**
 * One-shot confetti burst on the UI thread. Remount it (change its `key`) to fire again.
 * `origin` is where it bursts from, as fractions of the box (default: the centre).
 */
export const Confetti = memo(function Confetti({
  width,
  height,
  origin = { x: 0.5, y: 0.5 },
}: {
  width: number;
  height: number;
  origin?: { x: number; y: number };
}) {
  const reduce = useReducedMotion();
  const [pieces] = useState(() => makeBurst(newSeed()));
  const clock = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    clock.value = withTiming(1, { duration: DURATION + 200, easing: Easing.linear });
  }, [clock, reduce]);

  if (reduce) return null;
  const ox = width * origin.x;
  const oy = height * origin.y;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { width, height }]}>
      {pieces.map((p, i) => (
        <Bit key={i} p={p} ox={ox} oy={oy} clock={clock} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({ piece: { position: 'absolute', left: 0, top: 0 } });

import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/theme';

const PALETTE = [colors.ink, colors.sparkle, colors.cream, colors.heart, colors.inkQuiet];

type Piece = {
  x: number;
  drift: number;
  rot: number;
  delay: number;
  size: number;
  color: string;
  round: boolean;
};

function makePieces(count: number, width: number): Piece[] {
  // deterministic pseudo-random so re-renders don't reshuffle the burst
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    x: rnd() * width,
    drift: (rnd() - 0.5) * 120,
    rot: (rnd() - 0.5) * 720,
    delay: rnd() * 220,
    size: 6 + rnd() * 6,
    color: PALETTE[i % PALETTE.length] ?? colors.ink,
    round: rnd() > 0.6,
  }));
}

const ConfettiPiece = memo(function ConfettiPiece({ piece, fall }: { piece: Piece; fall: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      piece.delay,
      withTiming(1, { duration: 1700, easing: Easing.out(Easing.quad) }),
    );
  }, [piece.delay, t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.8 ? 1 : 1 - (t.value - 0.8) * 5,
    transform: [
      { translateX: piece.drift * t.value },
      { translateY: -40 + fall * t.value },
      { rotate: `${piece.rot * t.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: piece.x,
          width: piece.size,
          height: piece.round ? piece.size : piece.size * 0.45,
          borderRadius: piece.round ? piece.size / 2 : 1.5,
          backgroundColor: piece.color,
        },
        style,
      ]}
    />
  );
});

/** A one-shot confetti burst that runs on the UI thread (Reanimated). */
export const Confetti = memo(function Confetti({
  width,
  height,
  count = 42,
}: {
  width: number;
  height: number;
  count?: number;
}) {
  const pieces = useMemo(() => makePieces(count, width), [count, width]);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { width, height }]}>
      {pieces.map((p, i) => (
        <ConfettiPiece key={i} piece={p} fall={height * 0.75} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({ piece: { position: 'absolute', top: 0 } });

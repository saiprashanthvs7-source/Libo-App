import LottieView, { type AnimationObject } from 'lottie-react-native';
import { memo, useEffect, useRef } from 'react';
import { AccessibilityInfo, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { lottie, type LottieName } from '@/constants/assets';

type Props = {
  name: LottieName;
  /** Rendered width; height follows the composition's aspect ratio. */
  width: number;
  /** Play once and hold the last frame (the default), or loop. */
  loop?: boolean;
  /** Delay before playing, in ms. */
  delay?: number;
  /** Fires once the clip has played through. */
  onFinish?: () => void;
  /**
   * Replay the clip after a random pause in [min, max] ms each time it ends,
   * e.g. [6000, 8000] for a blink every 6 to 8 seconds. Ignored when `loop` is on.
   */
  repeatEvery?: [number, number];
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/**
 * Plays one of Libo's Lottie cats. Frame 0 is always the exact Figma pose, so
 * with Reduce Motion on we simply show the still frame.
 */
export const CatLottie = memo(function CatLottie({
  name,
  width,
  loop = false,
  delay = 0,
  onFinish,
  repeatEvery,
  style,
  accessibilityLabel = 'Libo the cat',
}: Props) {
  const ref = useRef<LottieView>(null);
  const replay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduceMotion = useRef(false);
  const [minGap, maxGap] = repeatEvery ?? [0, 0];

  useEffect(() => () => clearTimeout(replay.current), []);
  const source = lottie[name] as AnimationObject;
  const height = (width * source.h) / source.w;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        reduceMotion.current = reduce;
        if (cancelled || reduce) return;
        timer = setTimeout(() => ref.current?.play(), delay);
      })
      .catch(() => ref.current?.play());
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [delay]);

  return (
    <View
      style={[{ width, height }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <LottieView
        ref={ref}
        source={source}
        autoPlay={false}
        loop={loop}
        resizeMode="contain"
        style={StyleSheet.absoluteFill}
        onAnimationFinish={(cancelled) => {
          if (cancelled) return;
          onFinish?.();
          if (!loop && maxGap > 0 && !reduceMotion.current) {
            clearTimeout(replay.current);
            replay.current = setTimeout(
              () => {
                ref.current?.reset();
                ref.current?.play();
              },
              minGap + Math.random() * (maxGap - minGap),
            );
          }
        }}
      />
    </View>
  );
});

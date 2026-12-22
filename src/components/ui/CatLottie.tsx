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
  style,
  accessibilityLabel = 'Libo the cat',
}: Props) {
  const ref = useRef<LottieView>(null);
  const source = lottie[name] as AnimationObject;
  const height = (width * source.h) / source.w;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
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
          if (!cancelled) onFinish?.();
        }}
      />
    </View>
  );
});

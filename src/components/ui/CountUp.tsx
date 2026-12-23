import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, type StyleProp, type TextStyle } from 'react-native';

import type { ColorToken, TypeVariant } from '@/theme';

import { AppText } from './AppText';

type Props = {
  to: number;
  from?: number;
  duration?: number;
  delay?: number;
  variant?: TypeVariant;
  color?: ColorToken;
  style?: StyleProp<TextStyle>;
  /** Formats the running value, e.g. seconds to "0:51". */
  format?: (n: number) => string;
  /** Called on each whole-number step (for a tick sound or haptic). */
  onStep?: (n: number) => void;
  onDone?: () => void;
};

/** Counts a number up with an ease-out, so a result feels worked out rather than printed. */
export const CountUp = memo(function CountUp({
  to,
  from = 0,
  duration = 1200,
  delay = 0,
  variant = 'hero',
  color,
  style,
  format = String,
  onStep,
  onDone,
}: Props) {
  const [n, setN] = useState(from);
  const cb = useRef({ onStep, onDone });
  useEffect(() => {
    cb.current = { onStep, onDone };
  }, [onStep, onDone]);

  useEffect(() => {
    let raf = 0;
    let wait: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    let last = from;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) {
          setN(to);
          cb.current.onDone?.();
          return;
        }
        wait = setTimeout(() => {
          const start = Date.now();
          const frame = () => {
            const t = Math.min(1, (Date.now() - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const v = Math.round(from + (to - from) * eased);
            if (v !== last) {
              last = v;
              setN(v);
              cb.current.onStep?.(v);
            }
            if (t < 1) raf = requestAnimationFrame(frame);
            else cb.current.onDone?.();
          };
          raf = requestAnimationFrame(frame);
        }, delay);
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (wait) clearTimeout(wait);
    };
  }, [to, from, duration, delay]);

  return (
    <AppText variant={variant} color={color} style={style} accessibilityLabel={format(to)}>
      {format(n)}
    </AppText>
  );
});

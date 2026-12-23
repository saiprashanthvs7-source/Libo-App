import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, type StyleProp, type TextStyle } from 'react-native';

import { useSoundEffect } from '@/lib/sound';
import type { ColorToken, TypeVariant } from '@/theme';

import { AppText } from './AppText';

type Props = {
  text: string;
  onDone?: () => void;
  variant?: TypeVariant;
  color?: ColorToken;
  align?: 'left' | 'center';
  style?: StyleProp<TextStyle>;
  /** Milliseconds between steps. */
  speed?: number;
  /** Characters revealed per step. */
  step?: number;
  /** Wait before the first character. */
  delay?: number;
  /** Soft key tick every few characters. */
  sound?: boolean;
};

/**
 * Types text out a few characters at a time, then calls `onDone`.
 * The full string is reserved up front (the hidden tail is transparent), so
 * lines never jump while typing. With Reduce Motion on, it shows everything at once.
 */
export const Typewriter = memo(function Typewriter({
  text,
  onDone,
  variant = 'heading',
  color,
  align,
  style,
  speed = 28,
  step = 2,
  delay = 0,
  sound = true,
}: Props) {
  const [shown, setShown] = useState(0);
  const tick = useSoundEffect('typeTick', 0.12);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    let wait: ReturnType<typeof setTimeout> | null = null;
    setShown(0);
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) {
          setShown(text.length);
          doneRef.current?.();
          return;
        }
        wait = setTimeout(() => {
          let i = 0;
          timer = setInterval(() => {
            i = Math.min(text.length, i + step);
            setShown(i);
            if (sound && i % (step * 4) === 0) tick();
            if (i >= text.length) {
              if (timer) clearInterval(timer);
              doneRef.current?.();
            }
          }, speed);
        }, delay);
      });
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      if (wait) clearTimeout(wait);
    };
  }, [text, speed, step, delay, sound, tick]);

  return (
    <AppText
      variant={variant}
      color={color}
      align={align}
      style={style}
      accessibilityLabel={text}
      accessibilityLiveRegion="polite"
    >
      {text.slice(0, shown)}
      <AppText variant={variant} style={{ opacity: 0 }}>
        {text.slice(shown)}
      </AppText>
    </AppText>
  );
});

import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { AppText } from '@/components/ui';
import { useSoundEffect } from '@/lib/sound';
import type { TypeVariant } from '@/theme';

/**
 * Types Libo's reply out a few characters at a time with a soft key tick,
 * then calls `onDone`. With Reduce Motion on, it shows the full text at once.
 */
export const Typewriter = memo(function Typewriter({
  text,
  onDone,
  variant = 'heading',
  speed = 28,
}: {
  text: string;
  onDone?: () => void;
  variant?: TypeVariant;
  speed?: number;
}) {
  const [shown, setShown] = useState(0);
  const tick = useSoundEffect('typeTick', 0.12);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) {
          setShown(text.length);
          doneRef.current?.();
          return;
        }
        let i = 0;
        timer = setInterval(() => {
          i = Math.min(text.length, i + 2);
          setShown(i);
          if (i % 8 === 0) tick();
          if (i >= text.length) {
            if (timer) clearInterval(timer);
            doneRef.current?.();
          }
        }, speed);
      });
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [text, speed, tick]);

  return (
    <AppText variant={variant} accessibilityLabel={text} accessibilityLiveRegion="polite">
      {text.slice(0, shown)}
    </AppText>
  );
});

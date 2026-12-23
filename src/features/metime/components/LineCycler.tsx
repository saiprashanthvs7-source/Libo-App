import { memo, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Typewriter } from '@/components/ui';

import { SESSION_LINES } from '../model/sounds';

/** How long a line rests on screen after it has finished typing. */
const HOLD_MS = 5500;

/**
 * The Me time words. Each line types itself out softly (title, then the line),
 * rests for five or six seconds, fades, and the next one begins. It runs on its own
 * rhythm, whatever the session length, and stops while the session is paused.
 */
export const LineCycler = memo(function LineCycler({ running }: { running: boolean }) {
  const [index, setIndex] = useState(0);
  const [titleDone, setTitleDone] = useState(false);
  const [typed, setTyped] = useState(false);
  const line = SESSION_LINES[index % SESSION_LINES.length] ?? SESSION_LINES[0]!;

  useEffect(() => {
    if (!typed || !running) return;
    const t = setTimeout(() => {
      setTitleDone(false);
      setTyped(false);
      setIndex((i) => i + 1);
    }, HOLD_MS);
    return () => clearTimeout(t);
  }, [typed, running, index]);

  return (
    <Animated.View
      key={index}
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(700)}
      style={styles.wrap}
    >
      <Typewriter
        text={line.title}
        variant="hero"
        color="white"
        align="center"
        speed={60}
        step={1}
        delay={300}
        sound={false}
        onDone={() => setTitleDone(true)}
      />
      <View style={styles.sub}>
        {titleDone && (
          <Typewriter
            text={line.line}
            variant="body"
            color="line"
            align="center"
            speed={45}
            step={1}
            delay={250}
            sound={false}
            onDone={() => setTyped(true)}
          />
        )}
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 12, alignItems: 'center' },
  sub: { minHeight: 44 },
});

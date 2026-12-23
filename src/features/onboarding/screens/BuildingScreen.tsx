import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Icon, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { buildingSteps } from '../model/summary';
import { selectAnswers, useOnboardingStore } from '../store';

const RING = 187;
const STROKE = 10;
const R = (RING - STROKE) / 2;
const C = 2 * Math.PI * R;
const STEP_MS = 900;
/**
 * Extra time spread across the checklist. Three more seconds makes the wall feel
 * built for her rather than fetched: perceived effort raises perceived value.
 */
const EXTRA_MS = 3000;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * "Building your wall" loader. The ring fills over ~8 s with a soft haptic beat;
 * each checklist row completes with a tick sound and a firmer haptic.
 */
export function BuildingScreen() {
  const answers = useOnboardingStore(useShallow(selectAnswers));
  const steps = useMemo(() => buildingSteps(answers), [answers]);
  const [done, setDone] = useState(0);
  const [percent, setPercent] = useState(0);
  const progress = useSharedValue(0);
  const tick = useSoundEffect('tick', 0.6);
  const stepMs = STEP_MS + Math.round(EXTRA_MS / Math.max(1, steps.length));
  const total = steps.length * stepMs + 400;

  useEffect(() => {
    progress.value = withTiming(1, { duration: total, easing: Easing.inOut(Easing.quad) });
    const started = Date.now();
    const pct = setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - started) / total) * 100));
      setPercent(p);
    }, 80);
    // soft "filling" beat between rows
    const beat = setInterval(() => haptics.soft(), 300);
    const timers = steps.map((_, i) =>
      setTimeout(
        () => {
          setDone(i + 1);
          tick();
          haptics.pop();
        },
        (i + 1) * stepMs,
      ),
    );
    const finish = setTimeout(() => {
      clearInterval(beat);
      haptics.success();
      router.replace('/libo-profile');
    }, total + 500);
    return () => {
      clearInterval(pct);
      clearInterval(beat);
      timers.forEach(clearTimeout);
      clearTimeout(finish);
    };
  }, [progress, steps, tick, total, stepMs]);

  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - progress.value) }));

  return (
    <Screen>
      <View style={styles.top}>
        <View
          style={styles.ring}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
        >
          <Svg width={RING} height={RING}>
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={R}
              stroke={colors.lineSoft}
              strokeWidth={STROKE}
              fill="none"
            />
            <AnimatedCircle
              cx={RING / 2}
              cy={RING / 2}
              r={R}
              stroke={colors.black}
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${C} ${C}`}
              animatedProps={ringProps}
              transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
            />
          </Svg>
          <View style={styles.ringLabel}>
            <AppText variant="hero">{`${percent}%`}</AppText>
          </View>
        </View>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.head}>
          <AppText variant="title" align="center" accessibilityRole="header">
            {`Building your wall, ${answers.name || 'friend'}.`}
          </AppText>
          <AppText variant="bodySmall" color="inkMuted" align="center">
            Made from your answers. Give Libo a few seconds.
          </AppText>
        </Animated.View>
      </View>
      <Animated.View entering={FadeIn.duration(500).delay(200)} style={styles.card}>
        {steps.map((label, i) => {
          const isDone = i < done;
          return (
            <View key={label} style={[styles.row, i > 0 && styles.rowLine]}>
              <View style={[styles.dot, isDone && styles.dotDone]}>
                {isDone && <Icon name="check" size={14} color="white" strokeWidth={2.4} />}
              </View>
              <AppText
                variant="bodySmall"
                color={isDone ? 'ink' : 'inkQuiet'}
                style={styles.rowText}
                numberOfLines={2}
              >
                {label}
              </AppText>
            </View>
          );
        })}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingHorizontal: PAGE_PADDING,
  },
  ring: { width: RING, height: RING },
  ringLabel: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  head: { gap: 8 },
  card: {
    marginHorizontal: PAGE_PADDING,
    marginBottom: 24,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: 16,
  },
  row: { height: 60, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.divider },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: colors.black, borderColor: colors.black },
  rowText: { flex: 1 },
});

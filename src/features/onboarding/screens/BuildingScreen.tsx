import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedProps,
  ZoomIn,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Button, Chip, Icon, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { DAILY_MINUTES, TOPICS } from '../model/options';
import { buildingSteps, topicPhrase } from '../model/summary';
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

/** Rows ticked before Libo checks in with her, then the last two after she answers. */
const ASK_AFTER = 3;

type Phase = 'first' | 'ask' | 'adjust' | 'second';

/**
 * "Building your wall" loader. The ring fills with a soft haptic beat and each
 * checklist row completes with a tick and a firmer haptic. Before the last two rows,
 * Libo pauses with a small centred card, "Looks right?", showing her topics and minutes
 * as two pills (a yes, or a quick change), so the wall feels made for her rather than generated.
 */
export function BuildingScreen() {
  const answers = useOnboardingStore(useShallow(selectAnswers));
  const steps = useMemo(() => buildingSteps(answers), [answers]);
  const count = steps.length;
  const [done, setDone] = useState(0);
  const [percent, setPercent] = useState(0);
  const [phase, setPhase] = useState<Phase>('first');
  const progress = useSharedValue(0);
  const tick = useSoundEffect('tick', 0.6);
  const pop = useSoundEffect('heartPop', 0.4);
  const stepMs = STEP_MS + Math.round(EXTRA_MS / Math.max(1, count));
  const split = ASK_AFTER / count;

  // Runs once per phase; editing answers in the popup never restarts the loader.
  useEffect(() => {
    if (phase === 'ask' || phase === 'adjust') return;
    const first = phase === 'first';
    const from = first ? 0 : split;
    const to = first ? split : 1;
    const rows = first ? ASK_AFTER : count - ASK_AFTER;
    const span = rows * stepMs + (first ? 0 : 400);
    progress.value = withTiming(to, { duration: span, easing: Easing.inOut(Easing.quad) });
    const started = Date.now();
    const pct = setInterval(() => {
      const t = Math.min(1, (Date.now() - started) / span);
      setPercent(Math.round((from + (to - from) * t) * 100));
    }, 80);
    const beat = setInterval(() => haptics.soft(), 300);
    const timers = Array.from({ length: rows }, (_, i) =>
      setTimeout(
        () => {
          setDone((d) => d + 1);
          tick();
          haptics.pop();
        },
        (i + 1) * stepMs,
      ),
    );
    const end = setTimeout(
      () => {
        clearInterval(beat);
        if (first) {
          pop();
          haptics.select();
          setPhase('ask');
        } else {
          haptics.success();
          router.replace('/libo-profile');
        }
      },
      first ? span + 350 : span + 500,
    );
    return () => {
      clearInterval(pct);
      clearInterval(beat);
      timers.forEach(clearTimeout);
      clearTimeout(end);
    };
    // phase drives this effect; the rest is fixed for the screen's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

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
            Made from your answers, nobody else’s. A few seconds.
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
      {(phase === 'ask' || phase === 'adjust') && (
        <CheckIn
          adjusting={phase === 'adjust'}
          onYes={() => {
            haptics.success();
            setPhase('second');
          }}
          onAdjust={() => setPhase('adjust')}
        />
      )}
    </Screen>
  );
}

/** Libo's little "is this right?" card, with an inline tweak of topics and minutes. */
function CheckIn({
  adjusting,
  onYes,
  onAdjust,
}: {
  adjusting: boolean;
  onYes: () => void;
  onAdjust: () => void;
}) {
  const answers = useOnboardingStore(useShallow(selectAnswers));
  const toggleTopic = useOnboardingStore((s) => s.toggleTopic);
  const setMinutes = useOnboardingStore((s) => s.setDailyMinutes);
  const minutes = answers.dailyMinutes ?? 5;
  return (
    <Animated.View entering={FadeIn.duration(250)} style={styles.scrim}>
      <Animated.View entering={ZoomIn.duration(320).springify().damping(18)} style={styles.sheet}>
        <AppText variant="heading" align="center" accessibilityRole="header">
          {adjusting ? 'Change it' : 'Looks right?'}
        </AppText>
        {adjusting ? (
          <>
            <View style={styles.chips}>
              {TOPICS.filter((t) => t.id !== 'everything').map((t) => (
                <Chip
                  key={t.id}
                  label={t.label}
                  selected={answers.topics.includes(t.id)}
                  onPress={() => toggleTopic(t.id)}
                />
              ))}
            </View>
            <View style={styles.chips}>
              {DAILY_MINUTES.map((m) => (
                <Chip
                  key={m}
                  label={`${m} min`}
                  selected={minutes === m}
                  onPress={() => setMinutes(m)}
                />
              ))}
            </View>
            <Button label="Done" onPress={onYes} />
          </>
        ) : (
          <>
            <View style={styles.pills}>
              <View style={styles.pill}>
                <AppText variant="label" align="center">
                  {topicPhrase(answers).replace(/^./, (c) => c.toUpperCase())}
                </AppText>
              </View>
              <View style={styles.pill}>
                <AppText variant="label" align="center">{`${minutes} min a day`}</AppText>
              </View>
            </View>
            <View style={styles.row2}>
              <Button label="Change" variant="secondary" onPress={onAdjust} style={styles.flex} />
              <Button label="Yes" onPress={onYes} style={styles.flex} />
            </View>
          </>
        )}
      </Animated.View>
    </Animated.View>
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
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17,17,17,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  sheet: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 18,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  pills: { gap: 8 },
  pill: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  row2: { flexDirection: 'row', gap: 10, marginTop: 4 },
  flex: { flex: 1 },
});

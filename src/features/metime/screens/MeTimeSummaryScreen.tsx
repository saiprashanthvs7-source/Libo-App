import { router, useLocalSearchParams } from 'expo-router';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Button, CountUp, Screen } from '@/components/ui';
import { pawHref } from '@/features/rewards/actions';
import { useGlowNotes, useSoundEffect } from '@/lib/sound';
import { checkPaws } from '@/features/rewards/progress';
import { clock, mmss, shortDate } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { soundLabel } from '../model/sounds';
import { minutesToday, sessionsToday, useMeTimeStore } from '../store';

const COLS = 12;
const ROWS = 10;
/** The ending arrives in beats, so the minutes feel earned rather than printed. */
const T = {
  ticket: 350,
  count: 800,
  countMs: 1500,
  grid: 2600,
  row: 55,
  light: 3500,
};
/** Each minute lights on its own beat, slow enough to feel. Long sessions speed up a little. */
const lightStepFor = (n: number) => (n <= 6 ? 650 : n <= 15 ? 480 : 300);
/** Past this many squares the rest light together, so the ending never drags. */
const MAX_STEPPED = 20;

/** Bright green for a minute that was hers (dark-mode system green, vivid on black). */
const LIT = '#30D158';

/**
 * A square that was hers. It starts as dim as the rest, then lights up green with a
 * soft green glow that keeps breathing.
 */
const LitCell = memo(function LitCell({ active, delay }: { active: boolean; delay: number }) {
  const on = useSharedValue(0);
  const glow = useSharedValue(0);
  useEffect(() => {
    if (!active) return;
    on.value = withDelay(
      delay,
      withSequence(
        withTiming(1.25, { duration: 160, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 180 }),
      ),
    );
    glow.value = withDelay(
      delay + 340,
      withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [active, delay, on, glow]);
  const cellStyle = useAnimatedStyle(() => ({
    backgroundColor: on.value > 0.05 ? LIT : colors.blackSoft,
    transform: [{ scale: on.value > 0.05 ? on.value : 1 }],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: on.value > 0.05 ? 0.16 + glow.value * 0.22 : 0,
    transform: [{ scale: 1.12 + glow.value * 0.22 }],
  }));
  return (
    <View style={styles.cellSlot}>
      <Animated.View style={[styles.halo, haloStyle]} />
      <Animated.View style={[styles.cell, cellStyle]} />
    </View>
  );
});

/**
 * One calm ending (merges the ticket and the "quiet minutes vs a loud day"
 * card): this session as a ticket, today's total as lit squares. It plays in beats:
 * the ticket slides in and its time counts up, the grid fades in row by row at low
 * light, then her squares light up one by one (one per minute, each with its own rising
 * bell note and a soft haptic) and keep glowing, and
 * only then do the buttons appear. A paw, if earned, shows after Done. The reminder ask shows once, after the first session.
 */
export function MeTimeSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useMeTimeStore((s) => s.sessions.find((x) => x.id === id));
  const sessions = useMeTimeStore((s) => s.sessions);
  const reminderAsked = useMeTimeStore((s) => s.reminderAsked);
  const fresh = useRef<string[]>([]);
  const tick = useSoundEffect('tick', 0.3);
  const glow = useGlowNotes(0.55);
  const chime = useSoundEffect('successChime', 0.45);
  const [lightUp, setLightUp] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fresh.current = checkPaws();
    haptics.soft();
  }, []);

  const today = minutesToday(sessions);
  const count = sessionsToday(sessions);
  const lit = Math.min(COLS * ROWS, today);
  const cells = useMemo(() => Array.from({ length: COLS * ROWS }, (_, i) => i < lit), [lit]);
  const stepped = Math.min(lit, MAX_STEPPED);
  const lightStep = lightStepFor(stepped);
  const lightsDone = T.light + stepped * lightStep;

  // Light today's squares one by one with a pop and a haptic, then the closing chime.
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setLightUp(true), T.light));
    for (let i = 0; i < stepped; i++) {
      timers.push(
        setTimeout(
          () => {
            glow(i);
            haptics.soft();
          },
          T.light + i * lightStep,
        ),
      );
    }
    timers.push(
      setTimeout(() => {
        chime();
        haptics.success();
        setReady(true);
      }, lightsDone + 250),
    );
    return () => timers.forEach(clearTimeout);
  }, [stepped, lightStep, lightsDone, glow, chime]);

  if (!session) return null;
  const d = new Date(session.startedAt);
  const short = !session.completed;

  const next = (write: boolean) => {
    if (write) {
      router.replace('/compose/mood');
      return;
    }
    if (fresh.current.length) {
      router.replace(pawHref(fresh.current[0], 'metime'));
      return;
    }
    if (!reminderAsked) {
      router.replace('/me-time/reminder');
      return;
    }
    router.dismissTo('/home');
  };

  return (
    <Screen background="black" statusBar="light">
      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.head}>
          <AppText variant="eyebrow" color="inkQuiet" align="center">
            TODAY
          </AppText>
          <AppText variant="hero" color="white" align="center">
            {`${today} ${today === 1 ? 'minute' : 'minutes'}, all yours.`}
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(550).delay(T.ticket)} style={styles.ticket}>
          <View style={styles.ticketMain}>
            <AppText variant="eyebrow" color="inkMuted">
              ADMIT ONE · ME TIME
            </AppText>
            <AppText variant="heading">A ticket to yourself.</AppText>
            <AppText variant="caption" color="inkMuted">
              {`${shortDate(d)} · ${clock(d.getHours(), d.getMinutes())} · ${soundLabel(session.sound)}`}
            </AppText>
          </View>
          <View style={styles.perforation} />
          <View style={styles.ticketStub}>
            <CountUp
              to={session.seconds}
              delay={T.count}
              duration={T.countMs}
              variant="titleBold"
              format={mmss}
              onStep={(n) => {
                if (n % 3 === 0) tick();
                if (n % 6 === 0) haptics.soft();
              }}
              onDone={() => haptics.pop()}
            />
            <AppText variant="caption" color="inkMuted">{`${count} today`}</AppText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(T.grid)} style={styles.grid}>
          <AppText variant="eyebrow" color="inkQuiet">
            TODAY, YOU CHOSE YOU
          </AppText>
          <View style={styles.cells}>
            {Array.from({ length: ROWS }, (_, r) => (
              <Animated.View
                key={r}
                entering={FadeIn.duration(350).delay(T.grid + 150 + r * T.row)}
                style={styles.cellRow}
              >
                {cells.slice(r * COLS, r * COLS + COLS).map((on, c) => {
                  const i = r * COLS + c;
                  return on ? (
                    <LitCell
                      key={i}
                      active={lightUp}
                      delay={Math.min(i, stepped - 1) * lightStep}
                    />
                  ) : (
                    <View key={i} style={styles.cell} />
                  );
                })}
              </Animated.View>
            ))}
          </View>
          <AppText variant="caption" color="inkQuiet" align="center">
            {'Each green square is a minute that belonged only to you.'}
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(600).delay(lightsDone + 300)}>
          <AppText variant="label" color="white" align="center" style={styles.line}>
            {short
              ? 'Even a little counts. Be proud of that.'
              : 'You kept a promise to yourself today. Be proud of that.'}
          </AppText>
        </Animated.View>
      </ScrollView>
      <View style={styles.footer}>
        {ready && (
          <Animated.View entering={FadeIn.duration(450)} style={styles.footerInner}>
            <Button label="Done" variant="light" onPress={() => next(false)} />
            <Button label="Write about it" variant="ghostLight" onPress={() => next(true)} />
          </Animated.View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: PAGE_PADDING, paddingTop: 32, gap: 22 },
  head: { gap: 6 },
  ticket: {
    flexDirection: 'row',
    borderRadius: radius.md,
    backgroundColor: colors.cream,
    overflow: 'hidden',
  },
  ticketMain: { flex: 1, padding: 16, gap: 4 },
  perforation: {
    width: 0,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.inkQuiet,
    marginVertical: 10,
  },
  ticketStub: { width: 96, alignItems: 'center', justifyContent: 'center', gap: 2 },
  grid: { borderRadius: radius.lg, backgroundColor: colors.blackRaised, padding: 16, gap: 14 },
  cells: { gap: 5, width: COLS * 19 + (COLS - 1) * 5, alignSelf: 'center' },
  cellRow: { flexDirection: 'row', gap: 5 },
  cellSlot: { width: 19, height: 19, alignItems: 'center', justifyContent: 'center' },
  cell: { width: 19, height: 19, borderRadius: 5, backgroundColor: colors.blackSoft },
  halo: {
    position: 'absolute',
    width: 19,
    height: 19,
    borderRadius: 7,
    backgroundColor: LIT,
  },
  line: { marginTop: 4 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, minHeight: 116 },
  footerInner: { gap: 4 },
});

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/components/ui';
import { checkPaws } from '@/features/rewards/progress';
import { clock, mmss, shortDate } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { soundLabel } from '../model/sounds';
import { minutesToday, sessionsToday, useMeTimeStore } from '../store';

const COLS = 12;
const ROWS = 10;

/**
 * One calm ending (merges the ticket and the "quiet minutes vs a loud day"
 * card): this session as a ticket, today's total as lit squares. A paw, if
 * earned, shows after Done. The reminder ask shows once, after the first session.
 */
export function MeTimeSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = useMeTimeStore((s) => s.sessions.find((x) => x.id === id));
  const sessions = useMeTimeStore((s) => s.sessions);
  const reminderAsked = useMeTimeStore((s) => s.reminderAsked);
  const fresh = useRef<string[]>([]);

  useEffect(() => {
    fresh.current = checkPaws();
    haptics.soft();
  }, []);

  const today = minutesToday(sessions);
  const count = sessionsToday(sessions);
  const lit = Math.min(COLS * ROWS, today);
  const cells = useMemo(() => Array.from({ length: COLS * ROWS }, (_, i) => i < lit), [lit]);

  if (!session) return null;
  const d = new Date(session.startedAt);
  const short = !session.completed;

  const next = (write: boolean) => {
    if (write) {
      router.replace('/compose/mood');
      return;
    }
    if (fresh.current.length) {
      router.replace(`/paw/${fresh.current[0]}?celebrate=1`);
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
            {`${today} quiet ${today === 1 ? 'minute' : 'minutes'}.`}
          </AppText>
        </Animated.View>

        <Animated.View entering={ZoomIn.duration(450).delay(150)} style={styles.ticket}>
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
            <AppText variant="titleBold">{mmss(session.seconds)}</AppText>
            <AppText variant="caption" color="inkMuted">{`${count} today`}</AppText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(300)} style={styles.grid}>
          <AppText variant="eyebrow" color="inkQuiet">
            IN A DAY OF PINGS AND SCROLLS
          </AppText>
          <View style={styles.cells}>
            {cells.map((on, i) => (
              <View key={i} style={[styles.cell, on && styles.cellOn]} />
            ))}
          </View>
          <AppText variant="caption" color="inkQuiet" align="center">
            {short
              ? `Each square is one minute. Rounded up from ${mmss(session.seconds)}.`
              : 'Each square is one minute. The light ones were yours.'}
          </AppText>
        </Animated.View>

        <AppText variant="label" color="white" align="center" style={styles.line}>
          {short
            ? 'Short, and still yours. Every minute counts.'
            : 'Time spent on yourself never goes wasted.'}
        </AppText>
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Done" variant="light" onPress={() => next(false)} />
        <Button label="Write about it" variant="ghostLight" onPress={() => next(true)} />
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
  cells: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    width: COLS * 19 + (COLS - 1) * 5,
    alignSelf: 'center',
  },
  cell: { width: 19, height: 19, borderRadius: 5, backgroundColor: colors.blackSoft },
  cellOn: { backgroundColor: colors.white },
  line: { marginTop: 4 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
});

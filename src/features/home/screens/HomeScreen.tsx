import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AppText, Icon, IconButton } from '@/components/ui';
import { useJournalStore } from '@/features/journal/store';
import { useMeTimeStore } from '@/features/metime/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { nextPaw } from '@/features/rewards/model/paws';
import { useOwnedPaws, useProgressSnapshot } from '@/features/rewards/progress';
import { useRewardsStore } from '@/features/rewards/store';
import { finishedToday, useStoriesStore } from '@/features/stories/store';
import { useStreak } from '@/features/streak/useStreak';
import { dayPart, localDay } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING } from '@/theme';

import { HomeCat } from '../components/HomeCat';
import { PrimeCard } from '../components/PrimeCard';
import { RewardChip } from '../components/RewardChip';
import { RoomBackdrop } from '../components/RoomBackdrop';
import { TAB_BAR_HEIGHT } from '../components/TabBar';
import { WallNotes } from '../components/WallNotes';
import { useKnockTime } from '../hooks/useKnockTime';
import { primeHeadline, selectPrime } from '../model/prime';

/** Libo's width on Home; the PNG is 899 × 585. The ledge under the paws adds 34 pt. */
const catWidth = (screen: number) => Math.min(300, screen * 0.76);
const LEDGE_BELOW = 34;
/** Height of the soft white fade under the fixed header. */
const FADE = 28;
const HEADER_BG = colors.white;

/**
 * Home: Libo peeking over the wall, a greeting, the wall itself, and exactly
 * one card that says what to do next (open-time cases F1–F13). A new user sees
 * an empty wall and one big Write button.
 */
export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const name = useOnboardingStore((s) => s.name);
  const { notes, draft, replies } = useJournalStore(
    useShallow((s) => ({ notes: s.notes, draft: s.draft, replies: s.replies })),
  );
  const { sessions, paused } = useMeTimeStore(
    useShallow((s) => ({ sessions: s.sessions, paused: s.paused })),
  );
  const finished = useStoriesStore((s) => s.finished);
  const pending = useRewardsStore((s) => s.pending);
  const owned = useOwnedPaws();
  const snap = useProgressSnapshot();
  const streak = useStreak();
  const knock = useKnockTime();

  const prime = useMemo(() => {
    const today = localDay();
    const todayNotes = notes.filter((n) => n.localDay === today && !n.flagged);
    const latest = todayNotes[0];
    const next = nextPaw(snap, [...owned, ...pending]);
    const [have, need] = next ? next.progress(snap) : [0, 1];
    return selectPrime({
      notesCount: notes.length,
      noteToday: todayNotes.length > 0,
      storyToday: finishedToday(finished),
      meTimeToday: sessions.some((s) => s.localDay === today),
      pendingPaw: pending[0] ?? null,
      draft,
      pausedToday: paused && paused.localDay === today ? paused : null,
      dayPart: dayPart(),
      nextPaw: next ? { paw: next, have, need } : null,
      todayStoryId: latest ? (replies.find((r) => r.noteId === latest.id)?.storyId ?? null) : null,
    });
  }, [notes, draft, replies, sessions, paused, finished, pending, owned, snap]);

  const head = primeHeadline(prime, { name, streak: streak.current, dayPart: dayPart() });
  const isNew = prime.kind === 'first-note' && notes.length === 0;
  const catW = catWidth(width);
  const headerH = insets.top + (catW * 585) / 899 + LEDGE_BELOW - 18;

  return (
    <View style={styles.fill}>
      <View
        style={[styles.room, { top: headerH + 60, bottom: TAB_BAR_HEIGHT + insets.bottom + 24 }]}
        pointerEvents="none"
      >
        <RoomBackdrop width={width} height={height * 0.55} />
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerH, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(500).delay(150)} style={styles.head}>
          <AppText variant="titleBold" align="center" accessibilityRole="header">
            {head.title}
          </AppText>
          <AppText variant="bodySmall" color="inkMuted" align="center">
            {head.sub}
          </AppText>
          {streak.current > 0 && prime.kind !== 'first-note' ? (
            <View style={styles.streakChip}>
              <View style={[styles.statusDot, streak.todayLit && styles.statusOn]} />
              <AppText variant="caption" color="inkSoft">
                {streak.todayLit ? `Day ${streak.current} lit` : `Day ${streak.current} streak`}
              </AppText>
            </View>
          ) : null}
        </Animated.View>

        <View style={styles.wall}>
          {notes.length > 0 ? <WallNotes notes={notes} /> : null}
          {isNew ? <BigWrite /> : null}
        </View>

        {isNew ? (
          <AppText variant="caption" color="inkQuiet" align="center" style={styles.private}>
            Private. Only you and Libo.
          </AppText>
        ) : (
          <View style={styles.card}>
            <PrimeCard prime={prime} knockLabel={knock.label} />
          </View>
        )}
      </ScrollView>

      {/* Fixed header: Libo, profile and paws stay put; the wall scrolls under a white fade. */}
      <View style={[styles.header, { height: headerH + FADE }]} pointerEvents="box-none">
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <LinearGradient id="homeFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={HEADER_BG} stopOpacity={1} />
              <Stop offset={headerH / (headerH + FADE)} stopColor={HEADER_BG} stopOpacity={0.96} />
              <Stop offset="1" stopColor={HEADER_BG} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#homeFade)" />
        </Svg>
        <View style={[styles.top, { paddingTop: insets.top }]} pointerEvents="none">
          <Animated.View entering={FadeIn.duration(600)}>
            <HomeCat width={catW} screenWidth={width} />
          </Animated.View>
        </View>
        <View style={[styles.bar, { top: insets.top + 8 }]}>
          <IconButton
            name="user"
            label="Profile and settings"
            onPress={() => router.push('/profile')}
            tone="light"
          />
          <RewardChip count={owned.length} waiting={pending.length > 0} />
        </View>
      </View>
    </View>
  );
}

/** The big round Write button for an empty wall, with a slow breathing ring. */
function BigWrite() {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1400 }), withTiming(0, { duration: 1400 })),
      -1,
    );
  }, [pulse]);
  const ring = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.12 }],
    opacity: 0.55 - pulse.value * 0.35,
  }));
  return (
    <Animated.View entering={FadeIn.delay(300).duration(500)} style={styles.bigWrap}>
      <Animated.View style={[styles.bigRing, ring]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Write your first note"
        onPress={() => {
          haptics.tap();
          router.push('/compose/mood');
        }}
        style={({ pressed }) => [styles.big, pressed && styles.pressed]}
      >
        <Icon name="arrowRight" size={34} color="white" strokeWidth={2} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1 },
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
  room: { position: 'absolute', left: 0, right: 0 },
  top: { alignItems: 'center' },
  bar: {
    position: 'absolute',
    left: PAGE_PADDING - 4,
    right: PAGE_PADDING - 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  head: { paddingHorizontal: PAGE_PADDING, marginTop: 20, gap: 6, alignItems: 'center' },
  streakChip: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.line },
  statusOn: { backgroundColor: colors.success },
  wall: {
    flex: 1,
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 28,
  },
  card: { paddingHorizontal: 16 },
  private: { marginBottom: 8 },
  bigWrap: { width: 132, height: 132, alignItems: 'center', justifyContent: 'center' },
  bigRing: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: colors.lineSoft,
  },
  big: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.96 }] },
});

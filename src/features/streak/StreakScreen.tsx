import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { AppText, Button, Icon, Screen } from '@/components/ui';
import { useKnockTime } from '@/features/home/hooks/useKnockTime';
import { useJournalStore } from '@/features/journal/store';
import { currentWeek, localDay } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { CloudSky } from './CloudSky';
import { FlyingCat } from './FlyingCat';
import { useStreak } from './useStreak';

/**
 * First open of the day: the streak, framed kindly. Libo flies across a pale sky on a
 * sheet that catches the wind, with white clouds drifting past (she's carried along). A missed day shows as a
 * rest day, never as a broken streak. Moves on by itself after a few seconds.
 */
export function StreakScreen() {
  const { rest } = useLocalSearchParams<{ rest?: string }>();
  const streak = useStreak();
  const litDays = useJournalStore((s) => s.litDays);
  const restDays = useJournalStore((s) => s.restDays);
  const knock = useKnockTime();
  const week = currentWeek();
  const today = localDay();
  const thisWeek = week.filter((d) => litDays.includes(d.key)).length;
  const restUsed = rest === '1';
  const target = streak.current + (streak.todayLit ? 0 : 1);
  const { width, height } = useWindowDimensions();
  const catSize = Math.min(230, width * 0.56, height * 0.27);

  useEffect(() => {
    haptics.soft();
    const t = setTimeout(() => router.replace('/home'), restUsed ? 6000 : 3500);
    return () => clearTimeout(t);
  }, [restUsed]);

  const week7 = streak.current >= 7 && streak.current % 7 === 0;
  const eyebrow = restUsed
    ? 'REST DAY USED'
    : `${week7 ? `${streak.current}-DAY` : `DAY ${streak.current}`} STREAK`;
  const title = restUsed
    ? `Your ${streak.current} ${streak.current === 1 ? 'day is' : 'days are'} safe.`
    : week7
      ? 'A whole week. That’s you.'
      : streak.current === 1
        ? 'You’re back. That’s the habit.'
        : 'You came back again.';
  const sub = restUsed
    ? 'You missed yesterday, so Libo turned it into a rest day. You get one each week.'
    : streak.todayLit
      ? `${thisWeek} ${thisWeek === 1 ? 'night' : 'nights'} on your wall this week. Today is already lit.`
      : `${thisWeek} ${thisWeek === 1 ? 'night' : 'nights'} on your wall this week. One line today keeps Day ${target} lit.`;

  return (
    <View style={styles.fill}>
      <CloudSky />
      <Screen background="transparent">
        <Pressable
          style={styles.fill}
          onPress={() => router.replace('/home')}
          accessibilityRole="button"
          accessibilityLabel="Continue"
        >
          <View style={styles.center}>
            <Animated.View entering={FadeInDown.duration(700)}>
              <FlyingCat size={catSize} />
            </Animated.View>
            <Animated.View entering={FadeIn.duration(400)} style={styles.pill}>
              <AppText variant="eyebrow" color="inkSoft">
                {eyebrow}
              </AppText>
            </Animated.View>
            <Animated.View entering={ZoomIn.springify().damping(12).delay(150)}>
              <AppText style={styles.number}>{String(streak.current)}</AppText>
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(500).delay(300)} style={styles.words}>
              <AppText variant="titleBold" align="center">
                {title}
              </AppText>
              <AppText variant="bodySmall" color="inkMuted" align="center">
                {sub}
              </AppText>
            </Animated.View>

            <Animated.View entering={FadeIn.duration(500).delay(500)} style={styles.week}>
              {week.map((d) => {
                const lit = litDays.includes(d.key);
                const isRest = restDays.includes(d.key);
                const isToday = d.key === today;
                return (
                  <View key={d.key} style={styles.day}>
                    <View
                      style={[
                        styles.dot,
                        lit && styles.dotLit,
                        isRest && styles.dotRest,
                        isToday && !lit && styles.dotToday,
                      ]}
                    >
                      {lit ? <Icon name="check" size={16} color="white" strokeWidth={2.4} /> : null}
                      {isRest ? <Icon name="moon" size={14} color="inkSoft" /> : null}
                    </View>
                    <AppText variant="caption" color={isToday ? 'ink' : 'inkQuiet'}>
                      {d.label}
                    </AppText>
                  </View>
                );
              })}
            </Animated.View>

            <Animated.View entering={FadeIn.duration(500).delay(650)} style={styles.card}>
              <AppText variant="label">{`Libo will knock at ${knock.label}`}</AppText>
              <AppText variant="caption" color="inkQuiet">
                Or write now. It takes a minute.
              </AppText>
            </Animated.View>
          </View>
        </Pressable>
        <View style={styles.footer}>
          <AppText variant="caption" color="inkQuiet" align="center">
            Moves on by itself · tap anywhere to skip
          </AppText>
          <Button label="Continue" onPress={() => router.replace('/home')} />
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PAGE_PADDING,
    gap: 12,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  number: {
    fontFamily: 'BricolageGrotesque_700Bold',
    fontSize: 80,
    lineHeight: 86,
    color: colors.ink,
  },
  words: { gap: 8, alignItems: 'center' },
  week: { flexDirection: 'row', gap: 8, marginTop: 12 },
  day: { alignItems: 'center', gap: 6 },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotLit: { backgroundColor: colors.black },
  dotRest: { backgroundColor: colors.cream },
  dotToday: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.ink,
    backgroundColor: 'transparent',
  },
  card: {
    alignSelf: 'stretch',
    marginTop: 12,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    gap: 2,
  },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 12 },
});

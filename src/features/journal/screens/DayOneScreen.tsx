import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Confetti, Icon, Screen } from '@/components/ui';
import { knockTimeFor } from '@/features/onboarding/model/options';
import { useOnboardingStore } from '@/features/onboarding/store';
import { clock, weekFrom } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

const HIGHLIGHT_MS = 900;

/** Day 1 celebration: happy cat, today's dot lights up with confetti, a chime and a success haptic. */
export function DayOneScreen() {
  const { width, height } = useWindowDimensions();
  const loudest = useOnboardingStore((s) => s.loudest);
  const knock = knockTimeFor(loudest);
  const week = useMemo(() => weekFrom(new Date()), []);
  const [lit, setLit] = useState(false);
  const chime = useSoundEffect('successChime', 0.7);

  useEffect(() => {
    const t = setTimeout(() => {
      setLit(true);
      chime();
      haptics.success();
    }, HIGHLIGHT_MS);
    return () => clearTimeout(t);
  }, [chime]);

  return (
    <Screen background="surface">
      <View style={styles.art}>
        <CatLottie name="happy" width={250} delay={200} />
      </View>
      <Animated.View entering={FadeInDown.duration(500).delay(200)} style={styles.words}>
        <AppText variant="eyebrow" color="inkQuiet" align="center">
          DAY 1
        </AppText>
        <AppText variant="titleBold" align="center" accessibilityRole="header">
          Your wall has its first note.
        </AppText>
        <AppText variant="bodySmall" color="inkQuiet" align="center">
          The first line is the hardest one. It gets easier from here.
        </AppText>
      </Animated.View>

      <View style={styles.week} accessibilityLabel="Day 1 of your streak">
        {week.map((d, i) => (
          <View key={d.key} style={styles.day}>
            {i === 0 && lit ? (
              <Animated.View
                entering={ZoomIn.springify().damping(12)}
                style={[styles.dot, styles.dotOn]}
              >
                <Icon name="paw" size={14} color="white" />
              </Animated.View>
            ) : (
              <View style={styles.dot} />
            )}
            <AppText
              variant="caption"
              color={i === 0 ? 'ink' : 'inkQuiet'}
              style={i === 0 && styles.today}
            >
              {d.label}
            </AppText>
          </View>
        ))}
      </View>

      <Animated.View entering={FadeIn.duration(500).delay(HIGHLIGHT_MS + 300)} style={styles.card}>
        <Icon name="clock" size={20} />
        <View style={styles.cardText}>
          <AppText variant="label">{`Day 2 · tomorrow, ${clock(knock.hour, knock.minute)}`}</AppText>
          <AppText variant="caption" color="inkQuiet">
            Libo will knock. One line keeps the streak.
          </AppText>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <Button label="Go ahead" onPress={() => router.push('/sign-up')} />
      </View>
      {lit && <Confetti width={width} height={height} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  words: { paddingHorizontal: PAGE_PADDING, gap: 8 },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: PAGE_PADDING,
    marginTop: 28,
  },
  day: { alignItems: 'center', gap: 6 },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  dotOn: {
    backgroundColor: colors.black,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { fontWeight: '700' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    marginHorizontal: PAGE_PADDING,
    marginTop: 24,
    padding: 16,
  },
  cardText: { flex: 1, gap: 2 },
  footer: { padding: PAGE_PADDING, paddingBottom: 12 },
});

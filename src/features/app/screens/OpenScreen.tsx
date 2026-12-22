import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText, CatLottie, Screen } from '@/components/ui';
import { useJournalStore } from '@/features/journal/store';
import { computeStreak, planRestDay } from '@/features/streak/model';
import { localDay } from '@/lib/date';

import { useAppSessionStore } from '../store';

/**
 * Cold start only: the paw + heart plays while the app loads (≤1.5 s), then the
 * streak screen on the first open of the day (if there is a streak), then Home.
 */
export function OpenScreen() {
  useEffect(() => {
    const today = localDay();
    const j = useJournalStore.getState();
    const rest = planRestDay(j.litDays, j.restDays);
    if (rest) j.addRestDay(rest);
    const { streakSeenDay } = useAppSessionStore.getState();
    const streak = computeStreak(
      useJournalStore.getState().litDays,
      useJournalStore.getState().restDays,
    );
    const showStreak = streakSeenDay !== today && streak.current > 0;

    const t = setTimeout(() => {
      if (showStreak) {
        useAppSessionStore.getState().setStreakSeen(today);
        router.replace(rest ? '/streak?rest=1' : '/streak');
      } else {
        router.replace('/home');
      }
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <Screen>
      <View style={styles.center}>
        <CatLottie name="pawHeart" width={110} />
        <Animated.View entering={FadeIn.duration(600).delay(300)} style={styles.text}>
          <AppText variant="titleBold" align="center">
            Libo
          </AppText>
          <AppText variant="caption" color="inkQuiet" align="center">
            Your safe little wall
          </AppText>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  text: { gap: 4 },
});

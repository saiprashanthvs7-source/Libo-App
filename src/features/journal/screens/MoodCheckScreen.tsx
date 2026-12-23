import { router } from 'expo-router';
import { pawHref } from '@/features/rewards/actions';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Header, Screen } from '@/components/ui';
import { checkPaws } from '@/features/rewards/progress';
import { haptics } from '@/lib/haptics';
import { PAGE_PADDING } from '@/theme';

import { MoodPicker } from '../components/MoodPicker';
import type { Mood } from '../model/mood';
import { useJournalStore } from '../store';

/** Log a mood on its own. It lights today; writing about it is optional. */
export function MoodCheckScreen() {
  const [mood, setMood] = useState<Mood | null>(null);

  const save = (andWrite: boolean) => {
    if (!mood) return;
    const j = useJournalStore.getState();
    j.logMood(mood);
    haptics.success();
    const fresh = checkPaws();
    if (andWrite) {
      j.setDraftMood(mood);
      router.replace('/compose/write');
    } else if (fresh.length) router.replace(pawHref(fresh[0], 'mood'));
    else router.back();
  };

  return (
    <Screen>
      <Header onBack={() => router.back()} backIcon="close" />
      <Animated.View entering={FadeInDown.duration(450)} style={styles.head}>
        <AppText variant="eyebrow" color="inkQuiet">
          QUICK CHECK-IN
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          How do you feel right now?
        </AppText>
        <AppText variant="bodySmall" color="inkMuted">
          A mood counts on its own. Writing about it is up to you.
        </AppText>
      </Animated.View>
      <View style={styles.picker}>
        <MoodPicker value={mood} onChange={setMood} />
      </View>
      <View style={styles.footer}>
        <Button label="Write about it" disabled={!mood} onPress={() => save(true)} />
        <Button label="Just log it" variant="ghost" disabled={!mood} onPress={() => save(false)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: PAGE_PADDING, marginTop: 16, gap: 8 },
  picker: { paddingHorizontal: PAGE_PADDING, marginTop: 28 },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 12,
    gap: 4,
  },
});

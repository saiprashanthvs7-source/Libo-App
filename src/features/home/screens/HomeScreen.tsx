import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Screen } from '@/components/ui';
import { images } from '@/constants/assets';
import { moodLabel } from '@/features/journal/model/mood';
import { useJournalStore } from '@/features/journal/store';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import { StoryCarousel } from '@/features/stories/components/StoryCarousel';
import { pickStories } from '@/features/stories/services/pickStories';
import { PAGE_PADDING } from '@/theme';

import { TabBar } from '../components/TabBar';

/** First Home: Libo peeking in, the empty (or first-note) wall, and 5 stories picked from onboarding. */
export function HomeScreen() {
  const answers = useOnboardingStore(useShallow(selectAnswers));
  const firstNote = useJournalStore((s) => s.notes[0]);
  const stories = useMemo(
    () => pickStories(answers, { mood: firstNote?.mood ?? null }),
    [answers, firstNote?.mood],
  );
  const mood = firstNote?.mood ?? null;

  return (
    <Screen edges={['bottom']}>
      <Image
        source={images.home.wallBackground}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <Animated.View entering={FadeIn.duration(600)} style={styles.cat}>
        <Image
          source={images.home.catPeek}
          style={styles.catImg}
          contentFit="contain"
          accessibilityLabel="Libo peeking in"
        />
      </Animated.View>
      <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.head}>
        <AppText variant="titleBold" align="center" accessibilityRole="header">
          Your wall is waiting.
        </AppText>
        <AppText variant="body" color="inkMuted" align="center">
          {mood
            ? `You’re feeling ${moodLabel(mood).toLowerCase()}. Here are 5 stories picked for you.`
            : 'You can write whenever you feel...\nno compulsion'}
        </AppText>
      </Animated.View>
      <View style={styles.spacer} />
      <Animated.View entering={FadeIn.duration(500).delay(500)} style={styles.stories}>
        <AppText variant="eyebrow" color="inkQuiet" style={styles.label}>
          FOR YOU · 5 STORIES FROM YOUR ANSWERS
        </AppText>
        <StoryCarousel stories={stories} />
      </Animated.View>
      <View style={styles.tabs}>
        <TabBar onWrite={() => router.push('/mood')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cat: { alignItems: 'center' },
  catImg: { width: 280, height: 170 },
  head: { paddingHorizontal: PAGE_PADDING, marginTop: 36, gap: 6 },
  spacer: { flex: 1 },
  stories: { gap: 10 },
  label: { paddingHorizontal: PAGE_PADDING },
  tabs: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 8 },
});

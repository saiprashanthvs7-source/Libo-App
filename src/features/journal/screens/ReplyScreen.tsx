import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Screen } from '@/components/ui';
import { StoryCard } from '@/features/stories/components/StoryCard';
import { STORIES } from '@/features/stories/model/catalog';
import { PAGE_PADDING } from '@/theme';

import { useJournalStore } from '../store';

/** Libo's reply to the first note, plus one story picked for this mood. */
export function ReplyScreen() {
  const reply = useJournalStore((s) => s.replies[0]);
  const story = STORIES.find((s) => s.id === reply?.storyId);

  return (
    <Screen>
      <View style={styles.top}>
        <CatLottie name="peekSmall" width={160} delay={200} />
      </View>
      <Animated.View entering={FadeInDown.duration(600)} style={styles.bubble}>
        <AppText variant="eyebrow" color="inkQuiet">
          LIBO
        </AppText>
        <AppText variant="heading" accessibilityLiveRegion="polite">
          {reply?.text ?? 'Thank you for writing. I’ve hung it on your wall.'}
        </AppText>
      </Animated.View>
      {story && (
        <Animated.View entering={FadeIn.duration(500).delay(700)} style={styles.story}>
          <AppText variant="eyebrow" color="inkQuiet">
            {`A STORY FOR YOU · ${story.readMinutes} MIN`}
          </AppText>
          <StoryCard story={story} />
        </Animated.View>
      )}
      <View style={styles.footer}>
        <Button label="Later" variant="secondary" onPress={() => router.replace('/day-one')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', marginTop: 12 },
  bubble: { paddingHorizontal: PAGE_PADDING, marginTop: 20, gap: 10 },
  story: { paddingHorizontal: PAGE_PADDING, marginTop: 28, gap: 10 },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 12,
  },
});

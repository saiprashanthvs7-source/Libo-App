import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Screen, Typewriter } from '@/components/ui';
import { celebratePaws } from '@/features/rewards/actions';
import { useRewardsStore } from '@/features/rewards/store';
import { StoryCard } from '@/features/stories/components/StoryCard';
import { STORY_BY_ID } from '@/features/stories/model/catalog';
import { PAGE_PADDING } from '@/theme';

import { useComposeFlow } from '../flow';
import { useJournalStore } from '../store';

/**
 * Libo's reply types itself out, then the story card and the buttons appear.
 * In the app, a paw earned by this note is celebrated on the way out.
 */
export function ReplyScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const flow = useComposeFlow();
  const reply = useJournalStore((s) =>
    id ? s.replies.find((r) => r.noteId === id) : s.replies[0],
  );
  const story = reply ? STORY_BY_ID[reply.storyId] : undefined;
  const [typed, setTyped] = useState(false);

  const leave = (to?: 'story') => {
    const pending = useRewardsStore.getState().pending;
    if (to === 'story' && story) {
      router.replace(flow.inApp ? `/story/${story.id}` : `/first-story/${story.id}`);
      return;
    }
    if (flow.inApp && pending.length) {
      router.dismissTo('/home');
      setTimeout(() => celebratePaws(pending, { from: 'write' }), 50);
      return;
    }
    if (flow.inApp) router.dismissTo('/home');
    else router.replace(flow.after);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <CatLottie name="peekSmall" width={160} delay={200} />
        </View>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.bubble}>
          <AppText variant="eyebrow" color="inkQuiet">
            LIBO
          </AppText>
          <Typewriter
            text={reply?.text ?? 'Thank you for writing. I’ve hung it on your wall.'}
            onDone={() => setTyped(true)}
          />
        </Animated.View>
        {typed && story && (
          <Animated.View entering={FadeIn.duration(500)} style={styles.story}>
            <AppText variant="eyebrow" color="inkQuiet">
              {`A STORY FOR YOU · ${story.readMinutes} MIN`}
            </AppText>
            <StoryCard story={story} onPress={() => leave('story')} />
          </Animated.View>
        )}
      </ScrollView>
      {typed && (
        <Animated.View entering={FadeInDown.duration(400)} style={styles.footer}>
          {flow.inApp && story ? (
            <Button label="Read the story" onPress={() => leave('story')} />
          ) : null}
          <Button
            label="Later"
            variant={flow.inApp ? 'ghost' : 'secondary'}
            onPress={() => leave()}
          />
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 24 },
  top: { alignItems: 'center', marginTop: 12 },
  bubble: { paddingHorizontal: PAGE_PADDING, marginTop: 20, gap: 10 },
  story: { paddingHorizontal: PAGE_PADDING, marginTop: 28, gap: 10 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
});

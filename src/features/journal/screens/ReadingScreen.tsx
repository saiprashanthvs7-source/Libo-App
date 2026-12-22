import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText, CatLottie, Screen } from '@/components/ui';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import { useSettingsStore } from '@/features/settings/store';
import { PAGE_PADDING } from '@/theme';

import { useComposeFlow } from '../flow';
import { generateLiboReply } from '../services/liboReply';
import { useJournalStore } from '../store';

/** Libo reads the note (reading Lottie) while the reply is prepared. */
export function ReadingScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const flow = useComposeFlow();
  const note = useJournalStore((s) => (id ? s.notes.find((n) => n.id === id) : s.notes[0]));
  const answers = useOnboardingStore(useShallow(selectAnswers));

  useEffect(() => {
    if (!note) {
      router.replace(flow.after);
      return;
    }
    let alive = true;
    const { replies, saveReply } = useJournalStore.getState();
    const aiReplies = useSettingsStore.getState().aiReplies;
    const recent = replies.slice(0, 6).map((r) => r.storyId);
    const minWait = new Promise((r) => setTimeout(r, 2400));
    Promise.all([generateLiboReply(note, answers, { recentStoryIds: recent }), minWait])
      .then(([reply]) => {
        if (!alive) return;
        saveReply({
          noteId: note.id,
          text: aiReplies ? reply.text : 'Saved to your wall. Only you and me can read it.',
          storyId: reply.story.id,
        });
        router.replace({ pathname: flow.reply as never, params: { id: note.id } });
      })
      .catch(() => alive && router.replace(flow.after));
    return () => {
      alive = false;
    };
    // run once per note
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id]);

  const text = note?.title || note?.body || '';
  const preview = text.slice(0, 40);

  return (
    <Screen>
      <View style={styles.center}>
        <CatLottie name="reading" width={250} loop />
        <Animated.View entering={FadeIn.duration(700).delay(300)} style={styles.text}>
          <AppText variant="eyebrow" color="inkQuiet" align="center">
            READING SLOWLY
          </AppText>
          {preview ? (
            <AppText variant="quote" color="inkSoft" align="center" numberOfLines={2}>
              {`“${preview}${text.length > 40 ? '…' : ''}”`}
            </AppText>
          ) : null}
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    paddingHorizontal: PAGE_PADDING,
  },
  text: { gap: 10 },
});

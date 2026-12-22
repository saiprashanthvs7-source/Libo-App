import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText, CatLottie, Screen } from '@/components/ui';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import { PAGE_PADDING } from '@/theme';

import { generateLiboReply } from '../services/liboReply';
import { useJournalStore } from '../store';

/** Libo reads the note (reading Lottie) while the reply is prepared. */
export function ReadingScreen() {
  const note = useJournalStore((s) => s.notes[0]);
  const saveReply = useJournalStore((s) => s.saveReply);
  const answers = useOnboardingStore(useShallow(selectAnswers));

  useEffect(() => {
    if (!note) {
      router.replace('/mood');
      return;
    }
    let alive = true;
    const minWait = new Promise((r) => setTimeout(r, 2600));
    Promise.all([generateLiboReply(note, answers), minWait])
      .then(([reply]) => {
        if (!alive) return;
        saveReply({ noteId: note.id, text: reply.text, storyId: reply.story.id });
        router.replace('/reply');
      })
      .catch(() => alive && router.replace('/day-one'));
    return () => {
      alive = false;
    };
    // run once per note
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id]);

  const preview = (note?.title || note?.body || '').slice(0, 40);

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
              {`“${preview}${(note?.title || note?.body || '').length > 40 ? '…' : ''}”`}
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

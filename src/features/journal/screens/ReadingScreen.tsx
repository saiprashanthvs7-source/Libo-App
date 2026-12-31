import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText, CatLottie, Screen, ShimmerText } from '@/components/ui';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import { useSettingsStore } from '@/features/settings/store';
import { colors, PAGE_PADDING } from '@/theme';

import { useComposeFlow } from '../flow';
import { generateLiboReply } from '../services/liboReply';
import { useJournalStore } from '../store';

/** What Libo is doing, one line at a time, while the reply is prepared. */
const STATUS = [
  'Reading slowly…',
  'Noticing what stands out…',
  'Finding a story for you…',
  'Writing back to you…',
];
/** At least this long, so the reply feels considered rather than instant. */
const MIN_WAIT_MS = 5600;
const STATUS_MS = MIN_WAIT_MS / STATUS.length;

/**
 * Libo reads the note (reading Lottie) while the reply is prepared. A shimmering
 * status line moves through four beats and a thin bar fills, so the five-second
 * wait feels like real attention.
 */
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
    const { replies, notes, saveReply, flagNote } = useJournalStore.getState();
    const aiReplies = useSettingsStore.getState().aiReplies;
    const recent = replies.slice(0, 6).map((r) => r.storyId);
    const recentTexts = replies.slice(0, 6).map((r) => r.text);
    const recentMoods = notes
      .filter((n) => n.id !== note.id && n.mood)
      .slice(0, 5)
      .map((n) => n.mood!);
    const minWait = new Promise((r) => setTimeout(r, MIN_WAIT_MS));
    Promise.all([
      generateLiboReply(note, answers, { recentStoryIds: recent, recentTexts, recentMoods }),
      minWait,
    ])
      .then(([reply]) => {
        if (!alive) return;
        if (reply.safety) {
          flagNote(note.id);
          router.replace(flow.support);
          return;
        }
        saveReply({
          noteId: note.id,
          text: aiReplies ? reply.text : 'Saved to your wall. Only you and me can read it.',
          storyId: reply.story.id,
          personal: aiReplies ? reply.personal : undefined,
          source: reply.source,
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

  const [beat, setBeat] = useState(0);
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(1, { duration: MIN_WAIT_MS, easing: Easing.inOut(Easing.quad) });
    const id = setInterval(() => setBeat((b) => Math.min(STATUS.length - 1, b + 1)), STATUS_MS);
    return () => clearInterval(id);
  }, [fill]);
  const barStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  const text = note?.title || note?.body || '';
  const preview = text.slice(0, 40);

  return (
    <Screen>
      <View style={styles.center}>
        <CatLottie name="reading" width={250} loop />
        <Animated.View entering={FadeIn.duration(700).delay(300)} style={styles.text}>
          {preview ? (
            <AppText variant="quote" color="inkSoft" align="center" numberOfLines={2}>
              {`“${preview}${text.length > 40 ? '…' : ''}”`}
            </AppText>
          ) : null}
          <Animated.View key={beat} entering={FadeIn.duration(400)} style={styles.status}>
            <ShimmerText text={STATUS[beat] ?? ''} variant="label" color="inkSoft" />
          </Animated.View>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, barStyle]} />
          </View>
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
  text: { gap: 18, alignItems: 'center', alignSelf: 'stretch' },
  status: { minHeight: 22 },
  track: {
    width: 140,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.lineSoft,
    overflow: 'hidden',
  },
  fill: { height: 3, borderRadius: 2, backgroundColor: colors.ink },
});

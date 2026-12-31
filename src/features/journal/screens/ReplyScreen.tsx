import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Screen, Typewriter } from '@/components/ui';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import { celebratePaws } from '@/features/rewards/actions';
import { useRewardsStore } from '@/features/rewards/store';
import { StoryCard } from '@/features/stories/components/StoryCard';
import { STORY_BY_ID } from '@/features/stories/model/catalog';
import { useSettingsStore } from '@/features/settings/store';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { useComposeFlow } from '../flow';
import { aiAvailable } from '../services/aiReply';
import { generateLiboReply } from '../services/liboReply';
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
  const library = reply ? STORY_BY_ID[reply.storyId] : undefined;
  /** Libo's own story for this note leads; the library pick sits beside it. */
  const story = reply?.personal ?? library;
  const extra = reply?.personal ? library : undefined;
  const [typed, setTyped] = useState(false);
  const smart = useSettingsStore((x) => x.smartReplies);
  const repliesOn = useSettingsStore((x) => x.aiReplies);
  /** Asked once: after a built-in reply, when a personal one would be possible. */
  const askSmart =
    flow.inApp && repliesOn && smart === null && reply?.source === 'offline' && aiAvailable();
  const [upgrading, setUpgrading] = useState<'idle' | 'busy' | 'failed'>('idle');

  /** "Yes": turn personal replies on and rewrite this note's reply right away. */
  const turnOnSmart = async () => {
    useSettingsStore.getState().setSmartReplies(true);
    const { notes, replies, saveReply, flagNote } = useJournalStore.getState();
    const note = notes.find((n) => n.id === reply?.noteId);
    if (!note || !reply) return;
    setUpgrading('busy');
    const answers = selectAnswers(useOnboardingStore.getState());
    const fresh = await generateLiboReply(note, answers, {
      recentStoryIds: replies.slice(0, 6).map((r) => r.storyId),
      recentMoods: notes.filter((n) => n.id !== note.id && n.mood).slice(0, 5).map((n) => n.mood!),
    });
    if (fresh.safety) {
      flagNote(note.id);
      router.replace(flow.support);
      return;
    }
    if (fresh.source !== 'ai') {
      setUpgrading('failed');
      return;
    }
    setTyped(false);
    saveReply({ ...reply, text: fresh.text, personal: fresh.personal, source: 'ai' });
    setUpgrading('idle');
  };

  const leave = (to?: 'story' | 'extra') => {
    const pending = useRewardsStore.getState().pending;
    const open = to === 'extra' ? extra : to === 'story' ? story : undefined;
    if (open) {
      router.replace(flow.inApp ? `/story/${open.id}` : `/first-story/${open.id}`);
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
              {reply?.personal
                ? `LIBO WROTE YOU A STORY · ${story.readMinutes} MIN`
                : `A STORY FOR YOU · ${story.readMinutes} MIN`}
            </AppText>
            <View style={styles.cards}>
              <StoryCard story={story} onPress={() => leave('story')} />
              {extra ? <StoryCard story={extra} onPress={() => leave('extra')} /> : null}
            </View>
          </Animated.View>
        )}
        {upgrading !== 'idle' && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.ask}>
            {upgrading === 'busy' ? (
              <View style={styles.askRow}>
                <ActivityIndicator color={colors.ink} />
                <AppText variant="caption" color="inkSoft">
                  Libo is reading your note again…
                </AppText>
              </View>
            ) : (
              <AppText variant="caption" color="inkSoft">
                Personal replies are on. Libo couldn’t reach its AI just now, so your next note will
                get one.
              </AppText>
            )}
          </Animated.View>
        )}
        {typed && askSmart && upgrading === 'idle' && (
          <Animated.View entering={FadeIn.duration(500).delay(300)} style={styles.ask}>
            <AppText variant="label">Want replies to what you actually wrote?</AppText>
            <AppText variant="caption" color="inkSoft">
              Libo can send each note privately to its AI to write back and make you a short
              story. The note is used just for that reply and never stored. You can change this
              in Settings.
            </AppText>
            <View style={styles.askRow}>
              <Button label="Yes, personal replies" compact onPress={turnOnSmart} />
              <Button
                label="Keep it on my phone"
                compact
                variant="ghost"
                onPress={() => useSettingsStore.getState().setSmartReplies(false)}
              />
            </View>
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
  cards: { flexDirection: 'row', gap: 12 },
  ask: {
    marginHorizontal: PAGE_PADDING,
    marginTop: 24,
    padding: 16,
    gap: 8,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  askRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
});

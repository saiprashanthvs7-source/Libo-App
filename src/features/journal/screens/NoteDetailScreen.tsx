import { router, useLocalSearchParams } from 'expo-router';
import { pawHref } from '@/features/rewards/actions';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Button, Header, Icon, IconButton, ListRow, Screen, Sheet } from '@/components/ui';
import { checkPaws } from '@/features/rewards/progress';
import { StoryShape } from '@/features/stories/components/StoryShape';
import { STORY_BY_ID } from '@/features/stories/model/catalog';
import { clock, shortDate } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { MoodFace } from '../components/MoodFace';
import { MoodPicker } from '../components/MoodPicker';
import { moodLabel, type Mood } from '../model/mood';
import { useJournalStore } from '../store';
import { useUndoStore } from '../undo';

/**
 * One note: mood, date, title, text, Libo's reply, the story picked from it,
 * and "How do you feel about it now?". The … menu edits it or lets it go
 * (a paper-rip animation, then the note is removed with a short Undo).
 */
export function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const note = useJournalStore((s) => s.notes.find((n) => n.id === id));
  const reply = useJournalStore((s) => s.replies.find((r) => r.noteId === id));
  const [menu, setMenu] = useState(false);
  const [moodSheet, setMoodSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [moodAfter, setMoodAfter] = useState<Mood | null>(null);
  const [w, setW] = useState(0);
  const playRip = useSoundEffect('paperRip', 0.8);

  const rip = useSharedValue(0);
  const left = useAnimatedStyle(() => ({
    transform: [
      { translateX: -rip.value * 60 },
      { translateY: rip.value * 120 },
      { rotate: `${-rip.value * 10}deg` },
    ],
    opacity: 1 - rip.value * 0.9,
  }));
  const right = useAnimatedStyle(() => ({
    transform: [
      { translateX: rip.value * 60 },
      { translateY: rip.value * 160 },
      { rotate: `${rip.value * 12}deg` },
    ],
    opacity: 1 - rip.value * 0.9,
  }));

  if (!note) {
    return (
      <Screen>
        <Header onBack={() => router.back()} />
        <AppText variant="body" color="inkQuiet" align="center" style={styles.missing}>
          This note isn’t here any more.
        </AppText>
      </Screen>
    );
  }

  const story = reply ? STORY_BY_ID[reply.storyId] : undefined;
  const d = new Date(note.createdAt);

  const finishLetGo = () => {
    const snapshot = useJournalStore.getState().letGo(note.id);
    useUndoStore.getState().set(snapshot);
    const fresh = checkPaws();
    router.back();
    if (fresh.length) setTimeout(() => router.push(pawHref(fresh[0], 'letgo')), 400);
  };

  const letGo = () => {
    setConfirm(false);
    playRip();
    haptics.warn();
    setTimeout(() => haptics.pop(), 220);
    rip.value = withDelay(
      120,
      withTiming(1, { duration: 650, easing: Easing.in(Easing.cubic) }, (done) => {
        if (done) runOnJS(finishLetGo)();
      }),
    );
  };

  const body = (
    <>
      <View style={styles.meta}>
        {note.mood ? (
          <View style={styles.chip}>
            <MoodFace mood={note.mood} size={16} />
            <AppText variant="caption" color="inkSoft">
              {moodLabel(note.mood)}
            </AppText>
          </View>
        ) : null}
        <AppText variant="caption" color="inkQuiet">
          {`${shortDate(d)} · ${clock(d.getHours(), d.getMinutes())}`}
        </AppText>
      </View>
      {note.title ? (
        <AppText variant="titleBold" accessibilityRole="header">
          {note.title}
        </AppText>
      ) : null}
      <AppText variant="body" color="inkSoft" style={styles.text}>
        {note.body}
      </AppText>
    </>
  );

  return (
    <Screen>
      <Header
        onBack={() => router.back()}
        right={
          <IconButton name="more" label="Note options" onPress={() => setMenu(true)} tone="clear" />
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.paperWrap} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w === 0 ? (
            <View style={styles.half}>{body}</View>
          ) : (
            <>
              <Animated.View style={[{ width: w / 2 }, styles.clip, left]}>
                <View style={[styles.half, { width: w }]}>{body}</View>
              </Animated.View>
              <Animated.View
                style={[{ width: w / 2, left: w / 2 }, styles.clip, styles.overlay, right]}
                pointerEvents="none"
                importantForAccessibility="no-hide-descendants"
              >
                <View style={[styles.half, { width: w, marginLeft: -w / 2 }]}>{body}</View>
              </Animated.View>
            </>
          )}
        </View>

        {reply && !note.flagged ? (
          <View style={styles.reply}>
            <AppText variant="eyebrow" color="inkQuiet">
              LIBO REPLIED
            </AppText>
            <AppText variant="label">{reply.text}</AppText>
          </View>
        ) : null}

        {story && !note.flagged ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Story from this note: ${story.title}`}
            onPress={() => router.push(`/story/${story.id}`)}
            style={styles.story}
          >
            <View style={styles.flex}>
              <AppText variant="eyebrow" color="inkQuiet">
                STORY FROM THIS NOTE
              </AppText>
              <AppText variant="heading" color="white">
                {story.title}
              </AppText>
              <AppText variant="caption" color="line">{`Read · ${story.readMinutes} min`}</AppText>
            </View>
            <StoryShape shape={story.shape} size={48} />
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => setMoodSheet(true)}
          style={styles.after}
        >
          <View style={styles.flex}>
            <AppText variant="label">
              {note.moodAfter
                ? `Now: ${moodLabel(note.moodAfter.mood)}`
                : 'How do you feel about it now?'}
            </AppText>
            <AppText variant="caption" color="inkQuiet">
              {note.moodAfter ? 'Tap to update.' : 'Add a mood. It shows how things changed.'}
            </AppText>
          </View>
          <Icon name="chevronRight" size={18} color="inkQuiet" />
        </Pressable>

        <AppText variant="caption" color="inkQuiet" align="center" style={styles.private}>
          Only you and Libo can read this
        </AppText>
      </ScrollView>

      <Sheet visible={menu} onClose={() => setMenu(false)}>
        <ListRow
          icon="edit"
          label="Edit note"
          onPress={() => {
            setMenu(false);
            router.push(`/compose/write?edit=${note.id}`);
          }}
        />
        <ListRow
          icon="smile"
          label="Add how I feel now"
          onPress={() => {
            setMenu(false);
            setTimeout(() => setMoodSheet(true), 250);
          }}
        />
        <ListRow
          icon="scissors"
          label="Let it go"
          detail="Tear it off the wall. You can undo for a few seconds."
          destructive
          divider={false}
          onPress={() => {
            setMenu(false);
            setTimeout(() => setConfirm(true), 250);
          }}
        />
      </Sheet>

      <Sheet visible={confirm} onClose={() => setConfirm(false)}>
        <AppText variant="heading">Let this note go?</AppText>
        <AppText variant="bodySmall" color="inkMuted" style={styles.sheetText}>
          It will be torn off your wall and deleted from this phone, with Libo’s reply. Sometimes
          letting go is the point.
        </AppText>
        <Button label="Tear it off" onPress={letGo} />
        <Button label="Keep it" variant="ghost" onPress={() => setConfirm(false)} />
      </Sheet>

      <Sheet visible={moodSheet} onClose={() => setMoodSheet(false)}>
        <AppText variant="heading">How do you feel about it now?</AppText>
        <View style={styles.sheetGap}>
          <MoodPicker value={moodAfter ?? note.moodAfter?.mood ?? null} onChange={setMoodAfter} />
        </View>
        <Button
          label="Save"
          disabled={!moodAfter}
          onPress={() => {
            if (!moodAfter) return;
            useJournalStore.getState().addMoodAfter(note.id, moodAfter);
            haptics.success();
            setMoodSheet(false);
            const fresh = checkPaws();
            if (fresh.length) setTimeout(() => router.push(pawHref(fresh[0], 'letgo')), 350);
          }}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  missing: { marginTop: 80 },
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40, gap: 20 },
  paperWrap: { position: 'relative' },
  half: { gap: 12 },
  overlay: { position: 'absolute', top: 0 },
  clip: { overflow: 'hidden' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  text: { fontSize: 16, lineHeight: 25 },
  reply: { borderLeftWidth: 2, borderLeftColor: colors.lineSoft, paddingLeft: 14, gap: 6 },
  story: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.black,
  },
  flex: { flex: 1, gap: 3 },
  after: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  private: { marginTop: 8 },
  sheetText: { marginTop: 8, marginBottom: 20 },
  sheetGap: { marginVertical: 18 },
});

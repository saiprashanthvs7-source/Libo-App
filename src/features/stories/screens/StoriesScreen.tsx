import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Button, Icon, Screen } from '@/components/ui';
import { TAB_BAR_HEIGHT } from '@/features/home/components/TabBar';
import { useJournalStore } from '@/features/journal/store';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { useForYouAccess } from '../access';
import { StoryShape } from '../components/StoryShape';
import { StoryTile, TILE_WIDTH } from '../components/StoryTile';
import { COLLECTIONS, STORY_BY_ID, type Story } from '../model/catalog';
import { pickStories } from '../services/pickStories';
import { useStoriesStore } from '../store';

const GAP = 10;

/**
 * Stories tab. "For you" fills from your own notes (and onboarding answers
 * until there are notes); then collections you swipe sideways, each card
 * ending in a real author. The next card always peeks in from the right.
 */
export function StoriesScreen() {
  const insets = useSafeAreaInsets();
  const answers = useOnboardingStore(useShallow(selectAnswers));
  const { notes, replies } = useJournalStore(
    useShallow((s) => ({ notes: s.notes, replies: s.replies })),
  );
  const finished = useStoriesStore((s) => s.finished);
  const noteForYouOpen = useStoriesStore((s) => s.noteForYouOpen);
  const access = useForYouAccess();

  // Stories Libo attached to your notes, newest first, then answer-based picks.
  const forYou = useMemo(() => {
    const fromNotes: { story: Story; label: string }[] = [];
    for (const n of notes) {
      const r = replies.find((x) => x.noteId === n.id);
      const s = r ? STORY_BY_ID[r.storyId] : undefined;
      if (s && !fromNotes.some((f) => f.story.id === s.id)) {
        const d = new Date(n.createdAt);
        fromNotes.push({
          story: s,
          label: `${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()]} · ${s.topic.toUpperCase()}`,
        });
      }
    }
    return fromNotes.slice(0, 8);
  }, [notes, replies]);

  const fromAnswers = useMemo(() => pickStories(answers, { count: 5 }), [answers]);

  const openForYou = (id: string) => {
    if (!access.canOpen(id)) {
      router.push('/plus?from=stories');
      return;
    }
    noteForYouOpen(id);
    router.push(`/story/${id}`);
  };

  return (
    <Screen background="background" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.head}>
          <AppText variant="titleBold" accessibilityRole="header">
            stories.
          </AppText>
        </View>

        <Section
          title="For you"
          subtitle={
            forYou.length
              ? `Picked from your ${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`
              : 'Stories picked from your own words.'
          }
        >
          {forYou.length === 0 ? (
            <View style={styles.pad}>
              <View style={styles.prompt}>
                <View style={styles.flex}>
                  <AppText variant="heading">Write one note so Libo can get to know you.</AppText>
                  <AppText variant="caption" color="inkMuted">
                    Each note brings a short read, picked from what you wrote.
                  </AppText>
                  <View style={styles.promptBtn}>
                    <Button
                      label="Write a note"
                      compact
                      onPress={() => router.push('/compose/mood')}
                    />
                  </View>
                </View>
                <StoryShape shape="stack" size={64} />
              </View>
            </View>
          ) : (
            <Row
              data={forYou.map((f) => f.story)}
              render={(s, i) => (
                <StoryTile
                  story={s}
                  eyebrow={forYou[i]?.label}
                  read={!!finished[s.id]}
                  locked={!access.canOpen(s.id)}
                  onPress={() => openForYou(s.id)}
                />
              )}
              trailing={<TomorrowCard />}
            />
          )}
        </Section>

        {forYou.length === 0 && (
          <Section
            title="Picked from your answers"
            subtitle="A start, until Libo reads your notes."
          >
            <Row
              data={fromAnswers}
              render={(s) => <StoryTile story={s} read={!!finished[s.id]} />}
            />
          </Section>
        )}

        {COLLECTIONS.map((c) => {
          const stories = c.storyIds.map((id) => STORY_BY_ID[id]).filter(Boolean) as Story[];
          const readCount = stories.filter((s) => finished[s.id]).length;
          return (
            <Section
              key={c.id}
              title={c.title}
              subtitle={readCount ? `${c.subtitle} · ${readCount} read` : c.subtitle}
              onSeeAll={() => router.push(`/collection/${c.id}`)}
            >
              <Row data={stories} render={(s) => <StoryTile story={s} read={!!finished[s.id]} />} />
            </Section>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

function Section({
  title,
  subtitle,
  onSeeAll,
  children,
}: {
  title: string;
  subtitle: string;
  onSeeAll?: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.flex}>
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
          <AppText variant="caption" color="inkQuiet">
            {subtitle}
          </AppText>
        </View>
        {onSeeAll ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`See all ${title}`}
            onPress={onSeeAll}
            hitSlop={10}
            style={styles.seeAll}
          >
            <AppText variant="caption" color="inkSoft">
              See all
            </AppText>
            <Icon name="chevronRight" size={14} color="inkSoft" />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function Row({
  data,
  render,
  trailing,
}: {
  data: Story[];
  render: (s: Story, i: number) => React.ReactElement;
  trailing?: React.ReactElement;
}) {
  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={(s) => s.id}
      renderItem={({ item, index }) => render(item, index)}
      ItemSeparatorComponent={RowGap}
      ListFooterComponent={trailing ? <View style={styles.trailing}>{trailing}</View> : undefined}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      snapToInterval={TILE_WIDTH + GAP}
      decelerationRate="fast"
      initialNumToRender={3}
    />
  );
}

function RowGap() {
  return <View style={{ width: GAP }} />;
}

/** "Tomorrow's story": tonight's note decides it. */
function TomorrowCard() {
  return (
    <View style={[styles.tomorrow, { width: TILE_WIDTH + 40, height: TILE_WIDTH * 1.3 }]}>
      <AppText variant="eyebrow" color="inkQuiet">
        TOMORROW’S STORY
      </AppText>
      <AppText variant="cardTitle">Tonight’s note decides it.</AppText>
      <AppText variant="caption" color="inkMuted">
        Write about anything. Libo finds a story that fits.
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/compose/mood')}
        style={styles.tomorrowBtn}
      >
        <Icon name="edit" size={14} color="white" />
        <AppText variant="caption" color="white">
          Write tonight’s note
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { paddingHorizontal: PAGE_PADDING, paddingTop: 12, paddingBottom: 4 },
  section: { marginTop: 22, gap: 12 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    gap: 12,
  },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  row: { paddingHorizontal: PAGE_PADDING },
  pad: { paddingHorizontal: PAGE_PADDING },
  prompt: {
    flexDirection: 'row',
    gap: 12,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  promptBtn: { marginTop: 10, alignSelf: 'flex-start' },
  trailing: { marginLeft: GAP },
  tomorrow: {
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.line,
    padding: 14,
    gap: 6,
    justifyContent: 'center',
  },
  tomorrowBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.black,
  },
});

import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText, Header, ProgressBar, Screen } from '@/components/ui';
import { PAGE_PADDING } from '@/theme';

import { StoryTile } from '../components/StoryTile';
import { COLLECTION_BY_ID, STORY_BY_ID, type Story } from '../model/catalog';
import { useStoriesStore } from '../store';

/** See all: unread "Up next" first, then the ones already read (with a green tick). */
export function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = COLLECTION_BY_ID[id];
  const finished = useStoriesStore((s) => s.finished);
  const { width } = useWindowDimensions();
  if (!c) return null;
  const stories = c.storyIds.map((sid) => STORY_BY_ID[sid]).filter(Boolean) as Story[];
  const unread = stories.filter((s) => !finished[s.id]);
  const read = stories.filter((s) => finished[s.id]);
  const tileW = (width - PAGE_PADDING * 2 - 12) / 2;

  return (
    <Screen background="surface">
      <Header onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <AppText variant="titleBold" accessibilityRole="header">
            {c.title}
          </AppText>
          <AppText
            variant="caption"
            color="inkQuiet"
          >{`${stories.length} short reads · ${read.length} read`}</AppText>
          <View style={styles.bar}>
            <ProgressBar value={read.length / stories.length} fill="success" height={4} />
          </View>
        </View>
        {unread.length > 0 && (
          <Grid label="UP NEXT" stories={unread} tileW={tileW} finished={finished} />
        )}
        {read.length > 0 && <Grid label="READ" stories={read} tileW={tileW} finished={finished} />}
      </ScrollView>
    </Screen>
  );
}

function Grid({
  label,
  stories,
  tileW,
  finished,
}: {
  label: string;
  stories: Story[];
  tileW: number;
  finished: Record<string, string>;
}) {
  return (
    <View style={styles.group}>
      <AppText variant="eyebrow" color="inkQuiet">
        {label}
      </AppText>
      <View style={styles.grid}>
        {stories.map((s) => (
          <StoryTile key={s.id} story={s} read={!!finished[s.id]} width={tileW} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 40, gap: 24 },
  head: { gap: 4 },
  bar: { marginTop: 10 },
  group: { gap: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});

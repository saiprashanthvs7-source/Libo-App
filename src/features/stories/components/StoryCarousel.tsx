import { memo, useCallback } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';

import { PAGE_PADDING } from '@/theme';

import type { Story } from '../model/catalog';

import { STORY_CARD_WIDTH, StoryCard } from './StoryCard';

const GAP = 12;
const ITEM = STORY_CARD_WIDTH + GAP;

/** Horizontally snapping row of story cards. FlatList + fixed item layout keeps scrolling at 60/120 fps. */
export const StoryCarousel = memo(function StoryCarousel({
  stories,
  onPressStory,
}: {
  stories: Story[];
  onPressStory?: (story: Story) => void;
}) {
  const renderItem: ListRenderItem<Story> = useCallback(
    ({ item }) => <StoryCard story={item} onPress={onPressStory} />,
    [onPressStory],
  );

  return (
    <FlatList
      horizontal
      data={stories}
      keyExtractor={(s) => s.id}
      renderItem={renderItem}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={Separator}
      snapToInterval={ITEM}
      decelerationRate="fast"
      getItemLayout={(_, index) => ({ length: ITEM, offset: PAGE_PADDING + ITEM * index, index })}
      initialNumToRender={3}
      windowSize={3}
      accessibilityRole="list"
    />
  );
});

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING },
  separator: { width: GAP },
});

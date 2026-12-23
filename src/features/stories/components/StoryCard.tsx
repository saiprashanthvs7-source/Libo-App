import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import type { Story } from '../model/catalog';

import { StoryCoverBg } from './StoryCover';
import { StoryShape } from './StoryShape';

export const STORY_CARD_WIDTH = 168;
export const STORY_CARD_HEIGHT = 232;

/** Story card template: geometric shape, eyebrow (topic · minutes), title, one-line description. */
export const StoryCard = memo(function StoryCard({
  story,
  onPress,
}: {
  story: Story;
  onPress?: (story: Story) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${story.title}. ${story.readMinutes} minute read.`}
      onPress={() => {
        haptics.select();
        onPress?.(story);
      }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <StoryCoverBg story={story} fade={0.35} />
      {!story.cover && (
        <View style={styles.shape}>
          <StoryShape shape={story.shape} />
        </View>
      )}
      <View style={styles.body}>
        <AppText variant="eyebrow" color="inkQuiet" style={styles.eyebrow} numberOfLines={1}>
          {`${story.topic.toUpperCase()} · ${story.readMinutes} MIN`}
        </AppText>
        <AppText variant="cardTitle" color="white" numberOfLines={2}>
          {story.title}
        </AppText>
        <AppText variant="caption" color="inkQuiet" numberOfLines={2} style={styles.desc}>
          {story.description}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: STORY_CARD_WIDTH,
    height: STORY_CARD_HEIGHT,
    borderRadius: radius.lg,
    backgroundColor: colors.black,
    padding: 16,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  shape: { position: 'absolute', top: 14, right: 16 },
  body: { flex: 1, justifyContent: 'flex-end', gap: 6 },
  eyebrow: { fontSize: 10 },
  desc: { fontSize: 11.5, lineHeight: 15.5 },
});

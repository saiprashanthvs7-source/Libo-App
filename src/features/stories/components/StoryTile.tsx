import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import type { Story } from '../model/catalog';
import { StoryCoverBg } from './StoryCover';
import { StoryShape } from './StoryShape';

export const TILE_WIDTH = 148;

/** Dark story card for the Stories rows: isometric shape, minutes, title, author. */
export const StoryTile = memo(function StoryTile({
  story,
  read,
  locked,
  eyebrow,
  onPress,
  width = TILE_WIDTH,
}: {
  story: Story;
  read?: boolean;
  locked?: boolean;
  eyebrow?: string;
  onPress?: () => void;
  width?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${story.title}, ${story.author}, ${story.readMinutes} minutes${read ? ', read' : ''}${locked ? ', Libo+' : ''}`}
      onPress={() => {
        haptics.select();
        if (onPress) onPress();
        else router.push(`/story/${story.id}`);
      }}
      style={({ pressed }) => [
        styles.tile,
        { width, height: width * 1.3 },
        pressed && styles.pressed,
      ]}
    >
      <StoryCoverBg story={story} fade={0.4} />
      <View style={styles.top}>
        {eyebrow ? (
          <View style={styles.eyebrow}>
            <AppText variant="eyebrow" color="line" style={styles.eyebrowText} numberOfLines={1}>
              {eyebrow}
            </AppText>
          </View>
        ) : (
          <View />
        )}
        {read ? (
          <View style={styles.read}>
            <Icon name="check" size={12} color="white" strokeWidth={2.4} />
          </View>
        ) : locked ? (
          <Icon name="lock" size={14} color="inkQuiet" />
        ) : (
          <AppText
            variant="caption"
            color="inkQuiet"
            style={styles.small}
          >{`${story.readMinutes} min`}</AppText>
        )}
      </View>
      <View style={[styles.shape, story.cover ? styles.hidden : null]}>
        <StoryShape shape={story.shape} size={width * 0.42} />
      </View>
      <View style={styles.text}>
        <AppText variant="cardTitle" color="white" numberOfLines={2} style={styles.title}>
          {story.title}
        </AppText>
        <AppText variant="caption" color="inkQuiet" numberOfLines={1} style={styles.small}>
          {story.author}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  tile: {
    borderRadius: radius.lg,
    backgroundColor: colors.black,
    padding: 12,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 20,
  },
  eyebrow: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: colors.blackSoft,
    maxWidth: '75%',
  },
  eyebrowText: { fontSize: 9 },
  read: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shape: { alignItems: 'center' },
  text: { gap: 3 },
  title: { fontSize: 14.5, lineHeight: 18 },
  small: { fontSize: 11 },
});

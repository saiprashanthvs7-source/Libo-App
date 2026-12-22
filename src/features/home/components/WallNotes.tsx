import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText } from '@/components/ui';
import type { Note } from '@/features/journal/store';
import { colors } from '@/theme';

const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5];

/** Up to six of the latest notes pinned on the wall, each with a strip of tape. */
export const WallNotes = memo(function WallNotes({ notes }: { notes: Note[] }) {
  const pinned = notes.slice(0, 6);
  return (
    <View style={styles.grid} accessibilityLabel={`${notes.length} notes on your wall`}>
      {pinned.map((n, i) => (
        <Animated.View
          key={n.id}
          entering={FadeIn.delay(120 + i * 70).duration(400)}
          style={[styles.slot, { transform: [{ rotate: `${TILTS[i % TILTS.length]}deg` }] }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open note: ${n.title || n.body.slice(0, 40)}`}
            onPress={() => router.push(`/note/${n.id}`)}
            style={styles.paper}
          >
            <View style={styles.tape} />
            <AppText variant="caption" color="inkSoft" numberOfLines={4} style={styles.text}>
              {n.title || n.body}
            </AppText>
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 36,
  },
  slot: { width: 78 },
  paper: {
    width: 78,
    height: 78,
    backgroundColor: colors.white,
    borderRadius: 4,
    padding: 8,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tape: {
    position: 'absolute',
    top: -6,
    alignSelf: 'center',
    width: 30,
    height: 11,
    borderRadius: 2,
    backgroundColor: colors.inkMuted,
    opacity: 0.85,
  },
  text: { fontSize: 10, lineHeight: 13 },
});

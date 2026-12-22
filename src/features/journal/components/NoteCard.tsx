import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { PawImage } from '@/features/rewards/components/PawImage';
import type { PawDef } from '@/features/rewards/model/paws';
import { shortDate, clock } from '@/lib/date';
import { colors, radius } from '@/theme';

import { moodLabel } from '../model/mood';
import type { Note } from '../store';

/** A note in My Journal. A paw peeks in from the right when this note earned one. */
export const NoteCard = memo(function NoteCard({ note, paw }: { note: Note; paw?: PawDef }) {
  const d = new Date(note.createdAt);
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${note.title || note.body.slice(0, 60)}. ${moodLabel(note.mood)}. ${shortDate(d)}`}
        onPress={() => router.push(`/note/${note.id}`)}
        style={({ pressed }) => [styles.card, paw && styles.withPaw, pressed && styles.pressed]}
      >
        <View style={styles.tape} />
        <AppText variant="cardTitle" numberOfLines={2}>
          {note.title || note.body}
        </AppText>
        {note.title && note.body ? (
          <AppText variant="caption" color="inkMuted" numberOfLines={2}>
            {note.body}
          </AppText>
        ) : null}
        <View style={styles.meta}>
          {note.mood ? (
            <View style={styles.mood}>
              <AppText variant="caption" color="inkSoft">
                {moodLabel(note.mood)}
              </AppText>
            </View>
          ) : null}
          <AppText variant="caption" color="inkQuiet">
            {`${shortDate(d)} · ${clock(d.getHours(), d.getMinutes())}`}
          </AppText>
        </View>
      </Pressable>
      {paw ? (
        <View style={styles.paw} pointerEvents="none">
          <PawImage paw={paw} width={86} />
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: 16,
    paddingTop: 18,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  withPaw: { marginRight: 64 },
  pressed: { opacity: 0.85 },
  tape: {
    position: 'absolute',
    top: -5,
    left: 24,
    width: 36,
    height: 10,
    borderRadius: 2,
    backgroundColor: colors.lineSoft,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  mood: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: colors.surfaceMuted,
  },
  paw: {
    position: 'absolute',
    right: -8,
    top: '50%',
    marginTop: -58,
    transform: [{ rotate: '-90deg' }],
  },
});

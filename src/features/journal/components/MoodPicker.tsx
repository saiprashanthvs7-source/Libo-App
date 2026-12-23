import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import { MOODS, type Mood } from '../model/mood';
import { MoodFace } from './MoodFace';

/** 3 × 2 mood grid used in sheets ("How do you feel about it now?"). */
export const MoodPicker = memo(function MoodPicker({
  value,
  onChange,
}: {
  value: Mood | null;
  onChange: (m: Mood) => void;
}) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {MOODS.map((m) => {
        const on = value === m.id;
        return (
          <Pressable
            key={m.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={m.label}
            onPress={() => {
              haptics.select();
              onChange(m.id);
            }}
            style={[styles.tile, on && styles.on]}
          >
            <MoodFace mood={m.id} size={32} inverted={on} />
            <AppText variant="caption" color={on ? 'white' : 'inkSoft'} align="center">
              {m.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '31%',
    flexGrow: 1,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  on: { backgroundColor: colors.black, borderColor: colors.black },
});

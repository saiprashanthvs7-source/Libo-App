import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import { AppText } from './AppText';

/** Pill filter chip (mood filters, lengths). */
export const Chip = memo(function Chip({
  label,
  selected,
  onPress,
  icon,
  tone = 'light',
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      disabled={!onPress}
      onPress={() => {
        haptics.select();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.chip,
        dark ? styles.dark : styles.light,
        selected && (dark ? styles.darkOn : styles.lightOn),
        pressed && styles.pressed,
      ]}
    >
      {icon}
      <AppText
        variant="label"
        color={selected ? (dark ? 'ink' : 'white') : dark ? 'line' : 'inkSoft'}
        style={styles.text}
      >
        {label}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
  light: { backgroundColor: colors.white, borderColor: colors.divider },
  lightOn: { backgroundColor: colors.black, borderColor: colors.black },
  dark: { backgroundColor: colors.blackSoft, borderColor: colors.blackSoft },
  darkOn: { backgroundColor: colors.white, borderColor: colors.white },
  pressed: { opacity: 0.8 },
  text: { fontSize: 13.5 },
});

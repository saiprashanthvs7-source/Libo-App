import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon, type IconName } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

/** 345 × 64 answer row: icon well, label, optional hint. Haptic on every tap. */
export const OptionCard = memo(function OptionCard({
  label,
  hint,
  icon,
  selected,
  onPress,
  multi = false,
}: {
  label: string;
  hint?: string;
  icon?: IconName;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      accessibilityLabel={hint ? `${label}, ${hint}` : label}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}
    >
      {icon && (
        <View style={[styles.well, selected && styles.wellSelected]}>
          <Icon name={icon} size={20} color={selected ? 'white' : 'ink'} />
        </View>
      )}
      <View style={styles.text}>
        <AppText variant="label" color={selected ? 'white' : 'inkSoft'} numberOfLines={2}>
          {label}
        </AppText>
        {hint ? (
          <AppText variant="caption" color={selected ? 'line' : 'inkQuiet'} numberOfLines={1}>
            {hint}
          </AppText>
        ) : null}
      </View>
      {selected && <Icon name="check" size={18} color="white" strokeWidth={2} />}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  selected: { backgroundColor: colors.black, borderColor: colors.black },
  pressed: { transform: [{ scale: 0.985 }] },
  well: {
    width: 41,
    height: 43,
    borderRadius: radius.sm,
    backgroundColor: colors.iconWell,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wellSelected: { backgroundColor: colors.blackSoft },
  text: { flex: 1, gap: 2 },
});

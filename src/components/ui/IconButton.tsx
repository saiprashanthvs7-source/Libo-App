import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { haptics } from '@/lib/haptics';
import { colors, type ColorToken } from '@/theme';

import { Icon, type IconName } from './Icon';

/** 40-pt round icon button (back, close, more, search). */
export const IconButton = memo(function IconButton({
  name,
  onPress,
  label,
  tone = 'light',
  size = 40,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  tone?: 'light' | 'dark' | 'clear' | 'clearLight';
  size?: number;
}) {
  const bg: Record<typeof tone, string> = {
    light: colors.backButton,
    dark: colors.blackSoft,
    clear: 'transparent',
    clearLight: 'transparent',
  };
  const fg: ColorToken = tone === 'dark' || tone === 'clearLight' ? 'white' : 'ink';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg[tone] },
        pressed && styles.pressed,
      ]}
    >
      <Icon name={name} size={Math.round(size * 0.5)} color={fg} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});

import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { colors } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

/** Settings and menu row: icon, label, optional detail, chevron or switch. */
export const ListRow = memo(function ListRow({
  icon,
  label,
  detail,
  onPress,
  value,
  onToggle,
  destructive,
  right,
  divider = true,
}: {
  icon?: IconName;
  label: string;
  detail?: string;
  onPress?: () => void;
  value?: boolean;
  onToggle?: (v: boolean) => void;
  destructive?: boolean;
  right?: ReactNode;
  divider?: boolean;
}) {
  const isSwitch = onToggle != null;
  return (
    <Pressable
      accessibilityRole={isSwitch ? 'switch' : 'button'}
      accessibilityState={isSwitch ? { checked: !!value } : undefined}
      disabled={!onPress && !isSwitch}
      onPress={() => {
        haptics.select();
        if (isSwitch) onToggle(!value);
        else onPress?.();
      }}
      style={({ pressed }) => [styles.row, divider && styles.divider, pressed && styles.pressed]}
    >
      {icon && <Icon name={icon} size={20} color={destructive ? 'heart' : 'inkSoft'} />}
      <View style={styles.text}>
        <AppText variant="label" color={destructive ? 'heart' : 'ink'}>
          {label}
        </AppText>
        {detail ? (
          <AppText variant="caption" color="inkQuiet">
            {detail}
          </AppText>
        ) : null}
      </View>
      {right}
      {isSwitch ? (
        <Switch
          value={!!value}
          onValueChange={(v) => {
            haptics.select();
            onToggle(v);
          }}
          trackColor={{ true: colors.black, false: colors.lineSoft }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.lineSoft}
        />
      ) : onPress && !right ? (
        <Icon name="chevronRight" size={18} color="inkQuiet" />
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 2 },
});

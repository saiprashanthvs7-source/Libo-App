import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import { AppText } from './AppText';
import { Shimmer } from './Shimmer';

type Variant = 'primary' | 'secondary' | 'ghost' | 'light' | 'ghostLight' | 'cream';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  /** 44-pt height for buttons inside cards. */
  compact?: boolean;
  /** A slow band of light across the button, to draw the eye to one key CTA. */
  shimmer?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** 56-pt pill button from the Figma flow, with a light press-scale and a haptic tap. */
export const Button = memo(function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style,
  accessibilityHint,
  compact,
  shimmer = false,
}: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    haptics.tap();
    onPress();
  };

  const isPrimary = variant === 'primary';

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={handlePress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 18, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 300 });
      }}
      style={[
        styles.base,
        isPrimary && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        variant === 'ghostLight' && styles.ghost,
        variant === 'light' && styles.light,
        variant === 'cream' && styles.cream,
        compact && styles.compact,
        disabled && styles.disabled,
        animated,
        style,
      ]}
    >
      <View style={styles.row}>
        {icon}
        <AppText
          variant={compact ? 'label' : 'button'}
          color={isPrimary ? 'white' : variant === 'ghostLight' ? 'line' : 'ink'}
        >
          {label}
        </AppText>
      </View>
      {shimmer && !disabled && (
        <Shimmer
          radius={radius.pill}
          tone={isPrimary ? 'light' : 'dark'}
          intensity={isPrimary ? 0.32 : 0.08}
        />
      )}
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  primary: { backgroundColor: colors.black },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.divider,
  },
  ghost: { backgroundColor: 'transparent', height: 44 },
  light: { backgroundColor: colors.white },
  cream: { backgroundColor: colors.cream },
  compact: { height: 44, paddingHorizontal: 18 },
  disabled: { opacity: 0.35 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});

import { memo } from 'react';
import { Text, type TextProps } from 'react-native';

import { colors, type, type ColorToken, type TypeVariant } from '@/theme';

type Props = TextProps & {
  variant?: TypeVariant;
  color?: ColorToken;
  align?: 'left' | 'center' | 'right';
};

/** Typed wrapper so every string in the app uses a token from the type scale. */
export const AppText = memo(function AppText({
  variant = 'body',
  color = 'ink',
  align,
  style,
  ...rest
}: Props) {
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[type[variant], { color: colors[color] }, align ? { textAlign: align } : null, style]}
    />
  );
});

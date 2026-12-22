import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { mmss } from '@/lib/date';
import { colors } from '@/theme';

/** The finish line: a ring that empties as Me time counts down. */
export const CountdownRing = memo(function CountdownRing({
  size = 168,
  remaining,
  total,
}: {
  size?: number;
  remaining: number;
  total: number;
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? remaining / total : 0;
  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`${mmss(remaining)} left`}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.blackLine}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.lineSoft}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - frac)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.label}>
        <AppText variant="heading" color="white">
          {mmss(remaining)}
        </AppText>
        <AppText variant="eyebrow" color="inkQuiet">
          LEFT
        </AppText>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

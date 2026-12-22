import { memo } from 'react';
import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/theme';

/** Ring that fills toward a locked paw. */
export const ProgressRing = memo(function ProgressRing({
  size,
  value,
  stroke = 6,
}: {
  size: number;
  value: number;
  stroke?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} style={{ position: 'absolute' }}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={colors.lineSoft}
        strokeWidth={stroke}
        fill={colors.surfaceMuted}
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={colors.black}
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${c} ${c}`}
        strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
});

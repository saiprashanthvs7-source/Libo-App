import { memo } from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/theme';

import type { Mood } from '../model/mood';

/**
 * Filled mood emoji in the app's primary ink, drawn on a 32-pt grid. A solid face with
 * light features reads livelier than line icons at a glance. `inverted` flips it for a
 * selected (black) tile: light face, ink features.
 */
export const MoodFace = memo(function MoodFace({
  mood,
  size = 30,
  inverted = false,
}: {
  mood: Mood;
  size?: number;
  inverted?: boolean;
}) {
  const face = inverted ? colors.white : colors.black;
  const ink = inverted ? colors.black : colors.white;
  const blush = inverted ? colors.lineSoft : colors.blackSoft;
  const line = { stroke: ink, strokeWidth: 2, strokeLinecap: 'round' as const, fill: 'none' };

  const features = (() => {
    switch (mood) {
      case 'calm':
        return (
          <>
            <Path d="M9.5 14q2 2 4 0M18.5 14q2 2 4 0" {...line} />
            <Path d="M12.5 20.5q3.5 2.4 7 0" {...line} />
            <Ellipse cx={8.5} cy={18.5} rx={2.2} ry={1.4} fill={blush} />
            <Ellipse cx={23.5} cy={18.5} rx={2.2} ry={1.4} fill={blush} />
          </>
        );
      case 'good':
        return (
          <>
            <Path d="M9.5 13.5q2-2.4 4 0M18.5 13.5q2-2.4 4 0" {...line} />
            <Path d="M10 18.5h12q-.6 6-6 6t-6-6z" fill={ink} />
            <Ellipse cx={8} cy={18} rx={2} ry={1.3} fill={blush} />
            <Ellipse cx={24} cy={18} rx={2} ry={1.3} fill={blush} />
          </>
        );
      case 'low':
        return (
          <>
            <Path d="M9.5 12.5l3.5 1.2M22.5 12.5L19 13.7" {...line} />
            <Circle cx={11.5} cy={16} r={1.6} fill={ink} />
            <Circle cx={20.5} cy={16} r={1.6} fill={ink} />
            <Path d="M12 23.5q4-3 8 0" {...line} />
            <Path d="M22.6 18.6q1.4 2.2 0 3.1q-1.4-.9 0-3.1z" fill={ink} />
          </>
        );
      case 'anxious':
        return (
          <>
            <Circle cx={11.5} cy={14} r={2.6} fill={ink} />
            <Circle cx={20.5} cy={14} r={2.6} fill={ink} />
            <Circle cx={11.5} cy={14} r={1} fill={face} />
            <Circle cx={20.5} cy={14} r={1} fill={face} />
            <Path d="M11 22q1.7-1.6 3.3 0t3.4 0t3.3 0" {...line} />
            <Path d="M24.2 7.8q1.6 2.6 0 3.6q-1.6-1 0-3.6z" fill={ink} />
          </>
        );
      case 'angry':
        return (
          <>
            <Path d="M9 11l5 2.2M23 11l-5 2.2" {...line} strokeWidth={2.4} />
            <Circle cx={12} cy={16} r={1.6} fill={ink} />
            <Circle cx={20} cy={16} r={1.6} fill={ink} />
            <Path d="M12 23q4-2.2 8 0" {...line} />
          </>
        );
      case 'tired':
        return (
          <>
            <Path d="M9.5 15h4.5M18 15h4.5" {...line} />
            <Ellipse cx={16} cy={21.5} rx={2.2} ry={2.6} fill={ink} />
            <Path d="M20.5 7h3l-3 3.4h3" {...line} strokeWidth={1.4} />
          </>
        );
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16.5} r={13.5} fill={face} />
      {features}
    </Svg>
  );
});

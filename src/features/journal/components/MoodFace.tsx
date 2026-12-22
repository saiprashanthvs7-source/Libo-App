import { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme';

import type { Mood } from '../model/mood';

/** Simple line faces for the mood grid, drawn on a 32-pt grid. */
export const MoodFace = memo(function MoodFace({
  mood,
  size = 30,
  inverted = false,
}: {
  mood: Mood;
  size?: number;
  inverted?: boolean;
}) {
  const c = inverted ? colors.white : colors.ink;
  const s = { stroke: c, strokeWidth: 1.8, strokeLinecap: 'round' as const, fill: 'none' };
  const eyes =
    mood === 'calm' ? (
      <Path d="M10.5 13.5q1.5 1.5 3 0M18.5 13.5q1.5 1.5 3 0" {...s} />
    ) : mood === 'tired' ? (
      <Path d="M10 13.5h4M18 13.5h4" {...s} />
    ) : (
      <>
        <Circle cx={12} cy={13} r={1.4} fill={c} />
        <Circle cx={20} cy={13} r={1.4} fill={c} />
      </>
    );
  const mouth = {
    calm: 'M12 20q4 2.5 8 0',
    good: 'M11 19q5 4.5 10 0',
    low: 'M11.5 22q4.5-3.5 9 0',
    anxious: 'M11 21q1.7-1.5 3.3 0t3.4 0t3.3 0',
    angry: 'M12 21.5h8',
    tired: 'M13 21q3 1 6 0',
  }[mood];
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16} r={13} {...s} />
      {eyes}
      {mood === 'angry' && <Path d="M10 10.5l4 1.5M22 10.5l-4 1.5" {...s} />}
      <Path d={mouth} {...s} />
    </Svg>
  );
});

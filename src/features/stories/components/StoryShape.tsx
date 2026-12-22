import { memo } from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/theme';

import type { StoryShapeName } from '../model/catalog';

const TOP = colors.surfaceMuted;
const LEFT = colors.line;
const RIGHT = colors.inkQuiet;

/** Isometric shapes for the story-card template (same geometry as the Figma component). */
export const StoryShape = memo(function StoryShape({
  shape,
  size = 72,
}: {
  shape: StoryShapeName;
  size?: number;
}) {
  return (
    <Svg width={size} height={(size * 80) / 72} viewBox="0 0 72 80">
      {shape === 'cube' && (
        <>
          <Path d="M36 8L64 24L36 40L8 24Z" fill={TOP} />
          <Path d="M8 24L36 40V72L8 56Z" fill={LEFT} />
          <Path d="M64 24L36 40V72L64 56Z" fill={RIGHT} />
        </>
      )}
      {shape === 'stack' && (
        <>
          <Path d="M26 30L46 41.5L26 53L6 41.5Z" fill={TOP} />
          <Path d="M6 41.5L26 53V76L6 64.5Z" fill={LEFT} />
          <Path d="M46 41.5L26 53V76L46 64.5Z" fill={RIGHT} />
          <Path d="M48 6L66 16.5L48 27L30 16.5Z" fill={TOP} />
          <Path d="M30 16.5L48 27V48L30 37.5Z" fill={LEFT} />
          <Path d="M66 16.5L48 27V48L66 37.5Z" fill={RIGHT} />
        </>
      )}
      {shape === 'pyramid' && (
        <>
          <Path d="M36 6L8 58L36 74Z" fill={LEFT} />
          <Path d="M36 6L64 58L36 74Z" fill={RIGHT} />
        </>
      )}
      {shape === 'cylinder' && (
        <>
          <Path d="M12 20V62C12 69 23 74 36 74C49 74 60 69 60 62V20Z" fill={RIGHT} />
          <Path d="M12 20V62C12 69 23 74 36 74V26C23 26 12 23 12 20Z" fill={LEFT} />
          <Ellipse cx={36} cy={20} rx={24} ry={9} fill={TOP} />
        </>
      )}
      {shape === 'sphere' && (
        <>
          <Ellipse cx={36} cy={72} rx={22} ry={5} fill={colors.blackSoft} />
          <Circle cx={36} cy={40} r={28} fill={RIGHT} />
          <Path d="M36 12A28 28 0 0 0 10 50A28 28 0 0 1 54 18A28 28 0 0 0 36 12Z" fill={LEFT} />
          <Circle cx={27} cy={29} r={8} fill={TOP} />
        </>
      )}
    </Svg>
  );
});

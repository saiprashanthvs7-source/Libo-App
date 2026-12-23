import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

/**
 * A quiet room behind the wall, drawn in ink at very low opacity: an arched window
 * with a moon and two stars, a trailing plant, a small lamp and a floor line. It sets
 * a calm, private place without competing with the notes.
 */
export const RoomBackdrop = memo(function RoomBackdrop({
  width,
  height,
  opacity = 0.055,
}: {
  width: number;
  height: number;
  opacity?: number;
}) {
  const ink = colors.ink;
  const line = { stroke: ink, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const };
  return (
    <View style={[StyleSheet.absoluteFill, styles.wrap]} pointerEvents="none">
      <Svg
        width={width}
        height={height}
        viewBox="0 0 390 560"
        preserveAspectRatio="xMidYMid meet"
        opacity={opacity}
      >
        {/* arched window */}
        <Path d="M125 300 V170 a70 70 0 0 1 140 0 V300 Z" {...line} strokeWidth={3} />
        <Path d="M195 100 V300 M125 210 H265" {...line} />
        <Rect x={115} y={300} width={160} height={10} rx={5} fill={ink} />
        {/* moon and stars */}
        <Path d="M240 140 a20 20 0 1 1 -16 -26 a15 15 0 0 0 16 26 z" fill={ink} />
        <Path d="M160 150 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill={ink} />
        <Path d="M222 240 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2z" fill={ink} />
        {/* trailing plant on a hook */}
        <G>
          <Path d="M52 40 V112" {...line} />
          <Path d="M36 112 h32 l-5 24 h-22 z" fill={ink} />
          <Path d="M44 136 q-6 40 6 74 M58 136 q10 46 -2 92 M50 136 q2 30 -10 58" {...line} />
          {[
            [48, 170],
            [40, 196],
            [58, 160],
            [61, 196],
            [54, 222],
            [36, 186],
          ].map(([x, y], i) => (
            <Path key={i} d={`M${x} ${y} q8 -6 10 -14 q-10 2 -10 14z`} fill={ink} />
          ))}
        </G>
        {/* small lamp on a side table */}
        <Path d="M318 380 h36 l-8 -30 h-20 z" fill={ink} />
        <Path d="M336 380 V440 M318 440 h36 M326 440 V500 M346 440 V500" {...line} />
        {/* floor */}
        <Path d="M20 500 H370" {...line} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({ wrap: { alignItems: 'center', justifyContent: 'center' } });

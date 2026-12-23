import { memo } from 'react';
import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { PAW_VECTORS } from '../model/pawVectors';
import type { PawDef } from '../model/paws';

const LOCKED_FILL = '#B8B8BD';

/**
 * A paw sticker drawn from its vector (assets/images/paws/svg). The box is 3:4 and the arm
 * always sits on the bottom edge. Locked paws render as a flat grey shape, so she can see
 * what's coming without seeing it in colour.
 */
export const PawImage = memo(function PawImage({
  paw,
  width,
  locked = false,
}: {
  paw: PawDef;
  width: number;
  locked?: boolean;
}) {
  const v = PAW_VECTORS[paw.image];
  return (
    <View
      style={{ width, height: (width * 4) / 3, opacity: locked ? 0.45 : 1 }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${paw.name} paw${locked ? ', locked' : ''}`}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={v.viewBox.join(' ')}
        preserveAspectRatio="xMidYMax meet"
      >
        <G>
          {v.paths.map((p, i) => (
            <Path key={i} d={p.d} fill={locked ? LOCKED_FILL : p.fill} fillOpacity={p.opacity} />
          ))}
        </G>
      </Svg>
    </View>
  );
});

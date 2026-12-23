import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { images } from '@/constants/assets';
import { colors } from '@/theme';

import type { Story } from '../model/catalog';

/**
 * Full-bleed cover art behind a dark story card, with a fade to black at the bottom so
 * the white title stays readable. Renders nothing for stories without a cover.
 */
export const StoryCoverBg = memo(function StoryCoverBg({
  story,
  fade = 0.55,
}: {
  story: Story;
  /** Where the fade to black starts, from the top (0–1). */
  fade?: number;
}) {
  if (!story.cover) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={images.storyCovers[story.cover]}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={250}
        accessibilityIgnoresInvertColors
      />
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`fade-${story.id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={colors.black} stopOpacity={0} />
            <Stop offset={fade} stopColor={colors.black} stopOpacity={0.15} />
            <Stop offset={1} stopColor={colors.black} stopOpacity={0.95} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#fade-${story.id})`} />
      </Svg>
    </View>
  );
});

import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

import { images } from '@/constants/assets';

import type { PawDef } from '../model/paws';

/** A paw sticker. Locked paws render greyed and faint, so she can see what's coming. */
export const PawImage = memo(function PawImage({
  paw,
  width,
  locked = false,
}: {
  paw: PawDef;
  width: number;
  locked?: boolean;
}) {
  return (
    <Image
      source={images.paws[paw.image]}
      style={[{ width, height: (width * 4) / 3 }, locked && styles.locked]}
      contentFit="contain"
      accessibilityLabel={`${paw.name} paw${locked ? ', locked' : ''}`}
      tintColor={locked ? '#B8B8BD' : undefined}
    />
  );
});

const styles = StyleSheet.create({ locked: { opacity: 0.45 } });

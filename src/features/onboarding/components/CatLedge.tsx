import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatLottie } from '@/components/ui';
import { colors } from '@/theme';

/**
 * Libo peeking over a ledge at the top of every question screen.
 * Plays the peek-small clip once (one blink), then holds still until the user moves on.
 */
export const CatLedge = memo(function CatLedge({ delay = 250 }: { delay?: number }) {
  return (
    <View
      style={styles.wrap}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <CatLottie name="peekSmall" width={150} delay={delay} />
      <View style={styles.ledge} />
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 4 },
  ledge: { width: 220, height: 8, borderRadius: 4, backgroundColor: colors.surface, marginTop: -2 },
});

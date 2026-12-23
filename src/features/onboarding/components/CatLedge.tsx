import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CatLottie } from '@/components/ui';

/**
 * Libo peeking at the top of every question screen. Blinks on arrival, then again
 * every few seconds so the cat feels alive while she thinks.
 */
export const CatLedge = memo(function CatLedge({ delay = 250 }: { delay?: number }) {
  return (
    <View
      style={styles.wrap}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <CatLottie name="peekSmall" width={150} delay={delay} repeatEvery={[4000, 6500]} />
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 4 },
});

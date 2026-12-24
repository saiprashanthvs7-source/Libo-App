import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/components/ui';
import { PAGE_PADDING } from '@/theme';

import { HelloCat } from '../components/AnimatedCats';
import { useOnboardingStep } from '../flow';

/** Libo introduces itself (animated SVG: blinks, wags, glances down), then each line rises in. */
export function HelloScreen() {
  const { next } = useOnboardingStep('hello');
  return (
    <Screen>
      <View style={styles.art}>
        <Animated.View entering={FadeIn.duration(500)}>
          <HelloCat width={250} />
        </Animated.View>
      </View>
      <View style={styles.words}>
        <Animated.View entering={FadeInDown.duration(600).delay(500)}>
          <AppText variant="hero" accessibilityRole="header">
            Hi, I’m Libo.
          </AppText>
        </Animated.View>
        <Animated.View entering={FadeInDown.duration(600).delay(1000)}>
          <AppText variant="body" color="inkSoft">
            I help you clear your head in a few minutes a day. And I guard every word. Pinky
            promise.
          </AppText>
        </Animated.View>
        <Animated.View entering={FadeIn.duration(600).delay(1700)}>
          <AppText variant="bodySmall" color="inkQuiet">
            (I don’t have pinkies.)
          </AppText>
        </Animated.View>
      </View>
      <Animated.View entering={FadeIn.duration(400).delay(2100)} style={styles.footer}>
        <Button label="Nice to meet you" onPress={next} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  art: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 32 },
  words: { paddingHorizontal: PAGE_PADDING, gap: 8 },
  footer: { padding: PAGE_PADDING, paddingBottom: 12 },
});

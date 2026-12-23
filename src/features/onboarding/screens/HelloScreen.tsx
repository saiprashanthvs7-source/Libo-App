import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Screen } from '@/components/ui';
import { PAGE_PADDING } from '@/theme';

import { useOnboardingStep } from '../flow';

/** Libo introduces itself: cat waves in, then each line rises in on its own beat. */
export function HelloScreen() {
  const { next } = useOnboardingStep('hello');
  return (
    <Screen>
      <View style={styles.art}>
        <Animated.View entering={FadeIn.duration(500)}>
          <CatLottie name="sit" width={230} delay={300} repeatEvery={[2200, 3600]} />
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
            I guard everything you write. Pinky promise.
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

import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Icon } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, fonts, radius } from '@/theme';

import { QuestionLayout } from '../components/QuestionLayout';
import { useOnboardingStep } from '../flow';
import { shuffleName } from '../model/names';
import { useOnboardingStore } from '../store';

/**
 * Name step. A friendly name is already filled in so she can tap Next straight away;
 * the shuffle button offers another, or she types her own. The Next button rides on
 * top of the keyboard.
 */
export function NameScreen() {
  const { next, back } = useOnboardingStep('name');
  const saved = useOnboardingStore((s) => s.name);
  const setName = useOnboardingStore((s) => s.setName);
  const [value, setValue] = useState(() => saved || shuffleName(''));
  const spin = useSharedValue(0);
  const valid = value.trim().length > 0;

  const submit = () => {
    if (!valid) return;
    haptics.tap();
    setName(value.trim());
    next();
  };

  const shuffle = () => {
    haptics.select();
    spin.value = withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 0 }));
    setValue((v) => shuffleName(v));
  };

  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 180}deg` }] }));

  return (
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      <QuestionLayout
        onBack={back}
        title="What should I call you?"
        subtitle="I’ll use it on your wall and in every note I write back. A nickname works too."
        canContinue={valid}
        onContinue={submit}
      >
        <View style={styles.field}>
          <TextInput
            value={value}
            onChangeText={setValue}
            onSubmitEditing={submit}
            placeholder="Type a name you like"
            placeholderTextColor={colors.inkQuiet}
            autoFocus
            selectTextOnFocus
            autoCapitalize="words"
            autoComplete="given-name"
            textContentType="givenName"
            returnKeyType="next"
            maxLength={24}
            style={styles.input}
            accessibilityLabel="Your name"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Suggest another name"
            hitSlop={8}
            onPress={shuffle}
            style={styles.shuffle}
          >
            <Animated.View style={spinStyle}>
              <Icon name="shuffle" size={18} />
            </Animated.View>
          </Pressable>
        </View>
        <AppText variant="caption" color="inkQuiet" style={styles.hint}>
          Tap the shuffle for another idea.
        </AppText>
      </QuestionLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  field: { justifyContent: 'center' },
  input: {
    height: 60,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingLeft: 18,
    paddingRight: 60,
    fontFamily: fonts.bodySemi,
    fontSize: 18,
    color: colors.ink,
  },
  shuffle: {
    position: 'absolute',
    right: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: { marginTop: 8, marginLeft: 4 },
});

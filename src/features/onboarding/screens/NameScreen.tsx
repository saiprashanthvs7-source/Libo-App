import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput } from 'react-native';

import { haptics } from '@/lib/haptics';
import { colors, fonts, radius } from '@/theme';

import { QuestionLayout } from '../components/QuestionLayout';
import { useOnboardingStep } from '../flow';
import { useOnboardingStore } from '../store';

export function NameScreen() {
  const { next, back } = useOnboardingStep('name');
  const saved = useOnboardingStore((s) => s.name);
  const setName = useOnboardingStore((s) => s.setName);
  const [value, setValue] = useState(saved);
  const valid = value.trim().length > 0;

  const submit = () => {
    if (!valid) return;
    haptics.tap();
    setName(value);
    next();
  };

  return (
    <KeyboardAvoidingView
      style={styles.fill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <QuestionLayout
        onBack={back}
        title="What should I call you?"
        subtitle="Just a first name. I’m bad with long ones."
        canContinue={valid}
        onContinue={submit}
      >
        <TextInput
          value={value}
          onChangeText={setValue}
          onSubmitEditing={submit}
          placeholder="Your first name"
          placeholderTextColor={colors.inkQuiet}
          autoFocus
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          maxLength={24}
          style={styles.input}
          accessibilityLabel="Your first name"
        />
      </QuestionLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  input: {
    height: 60,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 18,
    fontFamily: fonts.bodySemi,
    fontSize: 18,
    color: colors.ink,
  },
});

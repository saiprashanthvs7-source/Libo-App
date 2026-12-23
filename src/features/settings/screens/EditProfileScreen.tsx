import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText, Button, Header, Screen } from '@/components/ui';
import { useAuthStore } from '@/features/auth/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { haptics } from '@/lib/haptics';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

export function EditProfileScreen() {
  const name = useOnboardingStore((s) => s.name);
  const setName = useOnboardingStore((s) => s.setName);
  const session = useAuthStore((s) => s.session);
  const [value, setValue] = useState(name);
  const provider = session
    ? (({ google: 'Google', facebook: 'Facebook', email: 'Email' } as const)[session.provider] ??
      null)
    : null;

  return (
    <Screen>
      <Header onBack={() => router.back()} title="Edit profile" />
      <View style={styles.content}>
        <View style={styles.field}>
          <AppText variant="eyebrow" color="inkQuiet">
            WHAT SHOULD LIBO CALL YOU
          </AppText>
          <TextInput
            value={value}
            onChangeText={setValue}
            maxLength={24}
            autoCapitalize="words"
            style={styles.input}
            accessibilityLabel="Your first name"
          />
        </View>
        <View style={styles.field}>
          <AppText variant="eyebrow" color="inkQuiet">
            SIGNED IN WITH
          </AppText>
          <View style={styles.readonly}>
            <AppText variant="label">{provider ?? 'Not signed in'}</AppText>
          </View>
          <AppText variant="caption" color="inkQuiet">
            Used for backup only. Never shown to anyone.
          </AppText>
        </View>
      </View>
      <View style={styles.footer}>
        <Button
          label="Save"
          disabled={!value.trim() || value.trim() === name}
          onPress={() => {
            setName(value);
            haptics.success();
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingTop: 12, gap: 24 },
  field: { gap: 8 },
  input: {
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    color: colors.ink,
    outlineWidth: 0,
  },
  readonly: {
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 12,
  },
});

import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Icon, Screen, Sheet, type IconName } from '@/components/ui';
import { continueAfterSignIn } from '@/features/backup/flow';
import { TopBar } from '@/features/onboarding/components/TopBar';
import { useOnboardingStore } from '@/features/onboarding/store';
import { colors, fonts, PAGE_PADDING, radius } from '@/theme';

import { appleAvailable, type AuthProvider } from '../services/authService';
import { useAuthStore } from '../store';

const PROMISES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'lock', title: 'Encrypted on your phone', body: 'Only you can open your notes.' },
  {
    icon: 'phone',
    title: 'Your wall, on any phone',
    body: 'Sign in again and everything comes back.',
  },
  { icon: 'mail', title: 'No posts, no spam', body: 'We never post or email without asking.' },
];

const PROVIDERS: { id: AuthProvider; label: string; icon: IconName }[] = [
  { id: 'google', label: 'Continue with Google', icon: 'google' },
  ...(appleAvailable
    ? [{ id: 'apple' as const, label: 'Continue with Apple', icon: 'apple' as const }]
    : []),
  { id: 'email', label: 'Continue with email', icon: 'mail' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Last onboarding step: save the wall with Google, Apple (iPhone) or an emailed code.
 * Then a new account gets its recovery code, and a returning one restores its backup.
 * Libo hangs from the very top edge of the screen, above the back button.
 */
export function SignUpScreen() {
  const name = useOnboardingStore((s) => s.name);
  const { signIn, sendCode, verifyCode, pending, error, clearError } = useAuthStore();
  const insets = useSafeAreaInsets();
  const [emailSheet, setEmailSheet] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [typeCode, setTypeCode] = useState(false);
  const [working, setWorking] = useState(false);

  const go = async (provider: AuthProvider) => {
    if (provider === 'email') {
      clearError();
      setEmailSheet(true);
      return;
    }
    const session = await signIn(provider);
    if (!session) return;
    setWorking(true);
    await continueAfterSignIn();
    setWorking(false);
  };

  const send = async () => {
    if (await sendCode(email.trim())) setCodeSent(true);
  };

  const verify = async () => {
    const session = await verifyCode(email.trim(), code.trim());
    if (!session) return;
    setEmailSheet(false);
    setWorking(true);
    await continueAfterSignIn();
    setWorking(false);
  };

  return (
    <Screen edges={['bottom']}>
      <View style={styles.cat}>
        <CatLottie name="hanging" width={300} delay={200} repeatEvery={[5000, 7000]} />
      </View>
      <View style={[styles.topBar, { top: insets.top }]}>
        <TopBar onBack={() => router.back()} />
      </View>
      <Animated.View entering={FadeInDown.duration(500)} style={styles.head}>
        <AppText variant="titleBold" accessibilityRole="header">
          {`Save your wall, ${name || 'friend'}.`}
        </AppText>
        <AppText variant="bodySmall" color="inkMuted">
          So your notes stay yours, even if you lose or change your phone. Libo never shares them.
        </AppText>
      </Animated.View>
      <Animated.View entering={FadeInDown.duration(500).delay(150)} style={styles.card}>
        {PROMISES.map((p, i) => (
          <View key={p.title} style={[styles.row, i > 0 && styles.rowLine]}>
            <View style={styles.well}>
              <Icon name={p.icon} size={18} />
            </View>
            <View style={styles.rowText}>
              <AppText variant="label">{p.title}</AppText>
              <AppText variant="caption" color="inkQuiet">
                {p.body}
              </AppText>
            </View>
          </View>
        ))}
      </Animated.View>
      <View style={styles.footer}>
        {error && !emailSheet ? (
          <AppText
            variant="caption"
            color="heart"
            align="center"
            accessibilityLiveRegion="assertive"
          >
            {error}
          </AppText>
        ) : null}
        {PROVIDERS.map((p, i) => (
          <Button
            key={p.id}
            label={p.label}
            variant={i === 0 ? 'primary' : 'secondary'}
            disabled={!!pending || working}
            icon={
              pending === p.id || (working && i === 0) ? (
                <ActivityIndicator color={i === 0 ? colors.white : colors.ink} />
              ) : (
                <Icon name={p.icon} size={20} color={i === 0 ? 'white' : 'ink'} />
              )
            }
            onPress={() => go(p.id)}
          />
        ))}
        <AppText variant="caption" color="inkQuiet" align="center">
          By continuing you agree to the Terms and Privacy Policy.
        </AppText>
      </View>

      <Sheet visible={emailSheet} onClose={() => setEmailSheet(false)}>
        <AppText variant="heading">{codeSent ? 'Check your email' : 'Continue with email'}</AppText>
        <AppText variant="caption" color="inkQuiet" style={styles.sheetSub}>
          {codeSent
            ? `We sent a sign-in link to ${email.trim()}. Open it on this phone and tap Sign in: Libo opens by itself. It can take a minute.`
            : 'We’ll email you a sign-in link. No password to remember.'}
        </AppText>
        {codeSent && !typeCode ? null : codeSent ? (
          <TextInput
            key="code"
            value={code}
            onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
            onSubmitEditing={verify}
            placeholder="6-digit code"
            placeholderTextColor={colors.inkQuiet}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            autoFocus
            style={[styles.input, styles.codeInput]}
            accessibilityLabel="Code from the email"
          />
        ) : (
          <TextInput
            key="email"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={send}
            placeholder="you@example.com"
            placeholderTextColor={colors.inkQuiet}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            autoFocus
            style={styles.input}
            accessibilityLabel="Email address"
          />
        )}
        {error ? (
          <AppText variant="caption" color="heart" accessibilityLiveRegion="assertive">
            {error}
          </AppText>
        ) : null}
        <View style={styles.sheetButtons}>
          {codeSent && !typeCode ? (
            <>
              <Button
                label="My email has a code instead"
                variant="secondary"
                onPress={() => setTypeCode(true)}
              />
              <Button
                label="Use a different email"
                variant="ghost"
                onPress={() => {
                  setCodeSent(false);
                  clearError();
                }}
              />
            </>
          ) : codeSent ? (
            <>
              <Button
                label="Verify"
                onPress={verify}
                disabled={code.length !== 6 || pending === 'email'}
                icon={pending === 'email' ? <ActivityIndicator color={colors.white} /> : undefined}
              />
              <Button
                label="Use a different email"
                variant="ghost"
                onPress={() => {
                  setCodeSent(false);
                  setTypeCode(false);
                  setCode('');
                  clearError();
                }}
              />
            </>
          ) : (
            <Button
              label="Send code"
              onPress={send}
              disabled={!EMAIL_RE.test(email.trim()) || pending === 'email'}
              icon={pending === 'email' ? <ActivityIndicator color={colors.white} /> : undefined}
            />
          )}
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cat: { alignItems: 'flex-end', marginTop: -6, marginRight: -24 },
  topBar: { position: 'absolute', left: 0, right: 0 },
  head: { paddingHorizontal: PAGE_PADDING, gap: 8, marginTop: 8 },
  card: {
    marginHorizontal: PAGE_PADDING,
    marginTop: 20,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.divider },
  well: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, gap: 1 },
  sheetSub: { marginTop: 6, marginBottom: 14 },
  sheetButtons: { gap: 8, marginTop: 12 },
  input: {
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: colors.ink,
  },
  codeInput: { fontSize: 22, letterSpacing: 6, textAlign: 'center' },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 8,
    gap: 10,
  },
});

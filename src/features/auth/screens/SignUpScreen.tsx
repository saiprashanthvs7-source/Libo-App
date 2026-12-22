import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, CatLottie, Icon, Screen, type IconName } from '@/components/ui';
import { TopBar } from '@/features/onboarding/components/TopBar';
import { useOnboardingStore } from '@/features/onboarding/store';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import type { AuthProvider } from '../services/authService';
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

/** Last onboarding step: save the wall with Apple or Google, then land on Home. */
export function SignUpScreen() {
  const name = useOnboardingStore((s) => s.name);
  const complete = useOnboardingStore((s) => s.complete);
  const { signIn, pending, error } = useAuthStore();

  const go = async (provider: AuthProvider) => {
    const ok = await signIn(provider);
    if (!ok) return;
    haptics.success();
    complete();
    router.dismissAll();
    router.replace('/home');
  };

  return (
    <Screen>
      <TopBar onBack={() => router.back()} />
      <View style={styles.cat}>
        <CatLottie name="hanging" width={300} delay={200} />
      </View>
      <Animated.View entering={FadeInDown.duration(500)} style={styles.head}>
        <AppText variant="title" accessibilityRole="header">
          {`Save your wall, ${name || 'friend'}.`}
        </AppText>
        <AppText variant="bodySmall" color="inkMuted">
          Sign in so your notes stay yours, even on a new phone. Libo never shares them.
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
        {error ? (
          <AppText
            variant="caption"
            color="heart"
            align="center"
            accessibilityLiveRegion="assertive"
          >
            {error}
          </AppText>
        ) : null}
        <Button
          label="Continue with Apple"
          disabled={!!pending}
          icon={
            pending === 'apple' ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Icon name="apple" size={20} color="white" />
            )
          }
          onPress={() => go('apple')}
        />
        <Button
          label="Continue with Google"
          variant="secondary"
          disabled={!!pending}
          icon={
            pending === 'google' ? (
              <ActivityIndicator color={colors.ink} />
            ) : (
              <Icon name="google" size={20} />
            )
          }
          onPress={() => go('google')}
        />
        <AppText variant="caption" color="inkQuiet" align="center">
          By continuing you agree to the Terms and Privacy Policy.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cat: { alignItems: 'center', marginTop: -8 },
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
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 8,
    gap: 10,
  },
});

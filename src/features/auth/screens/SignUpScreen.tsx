import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

const PROVIDERS: { id: AuthProvider; label: string; icon: IconName }[] = [
  { id: 'google', label: 'Continue with Google', icon: 'google' },
  { id: 'facebook', label: 'Continue with Facebook', icon: 'facebook' },
  { id: 'email', label: 'Continue with email', icon: 'mail' },
];

/**
 * Last onboarding step: save the wall with Google, Facebook or email, then land on Home.
 * Libo hangs from the very top edge of the screen, above the back button.
 */
export function SignUpScreen() {
  const name = useOnboardingStore((s) => s.name);
  const complete = useOnboardingStore((s) => s.complete);
  const { signIn, pending, error } = useAuthStore();
  const insets = useSafeAreaInsets();

  const go = async (provider: AuthProvider) => {
    const ok = await signIn(provider);
    if (!ok) return;
    haptics.success();
    complete();
    router.dismissAll();
    router.replace('/home');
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
        {PROVIDERS.map((p, i) => (
          <Button
            key={p.id}
            label={p.label}
            variant={i === 0 ? 'primary' : 'secondary'}
            disabled={!!pending}
            icon={
              pending === p.id ? (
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
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 8,
    gap: 10,
  },
});

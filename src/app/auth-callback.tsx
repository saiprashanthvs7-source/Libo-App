import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { isBrowserSignInOpen } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/store';
import { continueAfterSignIn } from '@/features/backup/flow';
import { useOnboardingStore } from '@/features/onboarding/store';
import { colors } from '@/theme';

/**
 * Sign-in links come back to `libo://auth-callback?code=…`.
 * - From the email: exchange the code for a session, then carry on like any sign-in
 *   (recovery code for a new account, restore for a returning one).
 * - From the Google sheet: the sheet already handles the code, so just step back.
 */
export default function AuthCallback() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
    if (!code || isBrowserSignInOpen()) return leave();
    (async () => {
      const session = await useAuthStore.getState().completeLink(code);
      if (!session) return router.replace('/sign-up');
      const onboarded = useOnboardingStore.getState().completedAt != null;
      await continueAfterSignIn(onboarded);
      if (onboarded) router.replace('/home');
    })();
  }, [code]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.ink} />
    </View>
  );
}

import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { colors } from '@/theme';

/**
 * Google sign-in returns to `libo://auth-callback`. The browser sheet hands the code
 * straight to the sign-up screen, so if Android also opens this route we just step back.
 */
export default function AuthCallback() {
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.ink} />
    </View>
  );
}

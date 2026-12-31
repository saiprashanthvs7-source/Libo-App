import { Redirect, Stack } from 'expo-router';

import { useAutoBackup } from '@/features/backup/useAutoBackup';
import { useOnboardingStore } from '@/features/onboarding/store';
import { colors } from '@/theme';

const dark = { contentStyle: { backgroundColor: colors.black } };

export default function AppLayout() {
  const done = useOnboardingStore((s) => s.completedAt != null);
  useAutoBackup();
  if (!done) return <Redirect href="/welcome" />;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="open" options={{ animation: 'none' }} />
      <Stack.Screen name="streak" options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="compose/mood" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="compose/reading" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="compose/reply" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="compose/support" options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="mood-check" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="story/[id]" options={{ animation: 'fade', ...dark }} />
      <Stack.Screen name="paw/[id]" options={{ animation: 'fade' }} />
      <Stack.Screen name="paws" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="me-time/index" options={{ animation: 'fade', ...dark }} />
      <Stack.Screen
        name="me-time/session"
        options={{ animation: 'fade', gestureEnabled: false, ...dark }}
      />
      <Stack.Screen
        name="me-time/summary"
        options={{ animation: 'fade', gestureEnabled: false, ...dark }}
      />
      <Stack.Screen name="me-time/reminder" options={{ animation: 'fade' }} />
      <Stack.Screen name="profile" options={{ animation: 'slide_from_left' }} />
      <Stack.Screen name="plus" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}

import { Redirect, Stack } from 'expo-router';

import { useOnboardingStore } from '@/features/onboarding/store';

export default function AppLayout() {
  const done = useOnboardingStore((s) => s.completedAt != null);
  if (!done) return <Redirect href="/welcome" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}

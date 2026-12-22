import { Redirect } from 'expo-router';

import { useAuthStore } from '@/features/auth/store';
import { useOnboardingStore } from '@/features/onboarding/store';

/** Entry: finished onboarding and signed in → Home, otherwise start onboarding. */
export default function Index() {
  const done = useOnboardingStore((s) => s.completedAt != null);
  const signedIn = useAuthStore((s) => s.session != null);
  return <Redirect href={done && signedIn ? '/home' : '/welcome'} />;
}

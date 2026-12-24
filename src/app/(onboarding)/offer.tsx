import { router } from 'expo-router';

import { PlusScreen } from '@/features/settings/screens/PlusScreen';

/** Libo+ offer at the end of onboarding, right after the first note. Either way, sign-up is next. */
export default function OnboardingOffer() {
  return <PlusScreen onDone={() => router.push('/sign-up')} />;
}

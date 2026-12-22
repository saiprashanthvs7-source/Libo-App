import { knockTimeFor } from '@/features/onboarding/model/options';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useSettingsStore } from '@/features/settings/store';
import { clock } from '@/lib/date';

/** The once-a-day reminder time: the user's setting, else the onboarding default. */
export function useKnockTime() {
  const loudest = useOnboardingStore((s) => s.loudest);
  const knock = useSettingsStore((s) => s.knock);
  const on = useSettingsStore((s) => s.knocksOn);
  const t = knock ?? knockTimeFor(loudest);
  return { hour: t.hour, minute: t.minute, label: clock(t.hour, t.minute), on };
}

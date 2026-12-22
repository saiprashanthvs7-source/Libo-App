import { useRewardsStore } from '@/features/rewards/store';
import { PAWS } from '@/features/rewards/model/paws';
import { useIsPlus } from '@/features/settings/store';

import { ME_TIME_SOUNDS, type MeTimeLength, type MeTimeSound } from './model/sounds';

/** Which sounds and lengths this user can pick (free tier + paw gifts + Libo+). */
export function useMeTimeAccess() {
  const plus = useIsPlus();
  const collected = useRewardsStore((s) => s.collected);
  const giftSounds = PAWS.filter((p) => p.unlocksSound && collected[p.id]).map(
    (p) => p.unlocksSound,
  );
  return {
    plus,
    soundOpen: (id: MeTimeSound['id']) =>
      plus ||
      ME_TIME_SOUNDS.find((s) => s.id === id)?.free === true ||
      giftSounds.includes(id as never),
    lengthOpen: (m: MeTimeLength) => plus || m === 5,
  };
}

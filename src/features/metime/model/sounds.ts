import type { AmbienceName } from '@/constants/assets';

export type SoundCategory = 'music' | 'water' | 'rain' | 'nature' | 'cosy' | 'quiet';

export type MeTimeSound = {
  id: AmbienceName | 'silence';
  label: string;
  free: boolean;
  category: SoundCategory;
};

export const SOUND_CATEGORIES: { id: SoundCategory; label: string }[] = [
  { id: 'music', label: 'Soothing music' },
  { id: 'water', label: 'Water' },
  { id: 'rain', label: 'Rain' },
  { id: 'nature', label: 'Nature' },
  { id: 'cosy', label: 'Cosy and travel' },
  { id: 'quiet', label: 'Quiet' },
];

/**
 * Soft music and gentle nature, no harsh noise (38 sounds plus silence). Free: Calm
 * garden, Soft piano, Stream and silence. The rest unlock with paws or Libo+, and
 * anyone can play a 20-second preview first.
 */
export const ME_TIME_SOUNDS: MeTimeSound[] = [
  { id: 'calmGarden', label: 'Calm garden', free: true, category: 'music' },
  { id: 'softPiano', label: 'Soft piano', free: true, category: 'music' },
  { id: 'harmony', label: 'Harmony', free: false, category: 'music' },
  { id: 'musicBox', label: 'Music box', free: false, category: 'music' },
  { id: 'universe', label: 'Universe', free: false, category: 'music' },
  { id: 'warmPads', label: 'Warm pads', free: false, category: 'music' },
  { id: 'guitarLullaby', label: 'Guitar lullaby', free: false, category: 'music' },
  { id: 'nightLofi', label: 'Night lo-fi', free: false, category: 'music' },
  { id: 'singingBowls', label: 'Singing bowls', free: false, category: 'music' },
  { id: 'templeBells', label: 'Temple bells', free: false, category: 'music' },
  { id: 'windChimes', label: 'Wind chimes', free: false, category: 'music' },
  { id: 'gentleStream', label: 'Stream', free: true, category: 'water' },
  { id: 'ocean', label: 'Ocean', free: false, category: 'water' },
  { id: 'lake', label: 'Lake', free: false, category: 'water' },
  { id: 'creek', label: 'Creek', free: false, category: 'water' },
  { id: 'babblingBrook', label: 'Babbling brook', free: false, category: 'water' },
  { id: 'gardenBrook', label: 'Brook in a garden', free: false, category: 'water' },
  { id: 'waterfall', label: 'Waterfall', free: false, category: 'water' },
  { id: 'underwater', label: 'Underwater', free: false, category: 'water' },
  { id: 'caveDrips', label: 'Cave drips', free: false, category: 'water' },
  { id: 'rain', label: 'Rain', free: false, category: 'rain' },
  { id: 'rainOnRoof', label: 'Rain on the roof', free: false, category: 'rain' },
  { id: 'monsoon', label: 'Monsoon verandah', free: false, category: 'rain' },
  { id: 'forestMorning', label: 'Forest', free: false, category: 'nature' },
  { id: 'nightCrickets', label: 'Night', free: false, category: 'nature' },
  { id: 'frogHealing', label: 'Frog healing', free: false, category: 'nature' },
  { id: 'grassland', label: 'Grassland', free: false, category: 'nature' },
  { id: 'farm', label: 'Farm morning', free: false, category: 'nature' },
  { id: 'desert', label: 'Desert dusk', free: false, category: 'nature' },
  { id: 'bambooGrove', label: 'Bamboo grove', free: false, category: 'nature' },
  { id: 'jungleDawn', label: 'Jungle dawn', free: false, category: 'nature' },
  { id: 'mountainWind', label: 'Mountain wind', free: false, category: 'nature' },
  { id: 'blizzard', label: 'Blizzard outside', free: false, category: 'nature' },
  { id: 'cabinInWoods', label: 'Cabin in the woods', free: false, category: 'cosy' },
  { id: 'campfire', label: 'Campfire', free: false, category: 'cosy' },
  { id: 'nightTrain', label: 'Train travel', free: false, category: 'cosy' },
  { id: 'sailboat', label: 'Sailboat', free: false, category: 'cosy' },
  { id: 'catPurr', label: 'Cat purr', free: false, category: 'cosy' },
  { id: 'silence', label: 'Silence', free: true, category: 'quiet' },
];

/** How long a locked sound plays before Libo+ is offered. */
export const PREVIEW_SECONDS = 20;

export const soundLabel = (id: MeTimeSound['id']) =>
  ME_TIME_SOUNDS.find((s) => s.id === id)?.label ?? '';

/** Lengths in minutes. Free tier gets 5; Libo+ adds 3 and 10. */
export const ME_TIME_LENGTHS = [3, 5, 10] as const;
export type MeTimeLength = (typeof ME_TIME_LENGTHS)[number];

/** One short psychology line on screen during the session; changes about once a minute. */
export const SESSION_LINES: { title: string; line: string }[] = [
  { title: 'Spotlight effect.', line: 'People notice you far less than you think.' },
  { title: 'Name it to tame it.', line: 'Naming a feeling makes it a little smaller.' },
  { title: 'Thoughts are weather.', line: 'They pass through. You’re the sky.' },
  { title: 'Rest is not a reward.', line: 'You don’t have to earn a few quiet minutes.' },
  { title: 'Out-breath, longer.', line: 'A slow breath out tells your body it’s safe.' },
  { title: 'Nothing to finish.', line: 'There’s no right way to do this. Just be here.' },
  {
    title: 'Bad is stronger than good.',
    line: 'Your mind holds on to the hard parts. Let one go.',
  },
  { title: 'The open loop.', line: 'Unfinished things nag. They can wait until after.' },
  { title: 'Alone, not lonely.', line: 'This is time you chose for yourself.' },
  { title: 'Notice your shoulders.', line: 'Let them drop a little. That’s all.' },
];

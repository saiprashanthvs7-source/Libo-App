import type { AmbienceName } from '@/constants/assets';

export type MeTimeSound = { id: AmbienceName | 'silence'; label: string; free: boolean };

/**
 * Free tier: four sounds plus silence. Paws unlock a few more (see rewards).
 * Calm garden (a slow warm pad with sparse soft bells) is the default.
 */
export const ME_TIME_SOUNDS: MeTimeSound[] = [
  { id: 'calmGarden', label: 'Calm garden', free: true },
  { id: 'rainOnWindow', label: 'Rain on window', free: true },
  { id: 'oceanHush', label: 'Ocean hush', free: true },
  { id: 'brownNoise', label: 'Brown noise', free: true },
  { id: 'softPiano', label: 'Soft piano', free: false },
  { id: 'forestMorning', label: 'Forest morning', free: false },
  { id: 'singingBowl', label: 'Singing bowl', free: false },
  { id: 'kettleAndRain', label: 'Kettle & rain', free: false },
  { id: 'catPurr', label: 'Cat purr', free: false },
  { id: 'silence', label: 'Silence', free: true },
];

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

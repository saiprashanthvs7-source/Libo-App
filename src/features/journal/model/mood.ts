export type Mood = 'calm' | 'good' | 'low' | 'anxious' | 'angry' | 'tired';

export const MOODS: { id: Mood; label: string }[] = [
  { id: 'calm', label: 'Calm' },
  { id: 'good', label: 'Good' },
  { id: 'low', label: 'Low' },
  { id: 'anxious', label: 'Anxious' },
  { id: 'angry', label: 'Angry' },
  { id: 'tired', label: 'Tired' },
];

export const moodLabel = (m: Mood | null) => MOODS.find((x) => x.id === m)?.label ?? '';

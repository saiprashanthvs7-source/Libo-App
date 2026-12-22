export type Reason = 'night' | 'lighter' | 'bottled' | 'understand' | 'cat';
export type Loudest = 'morning' | 'afternoon' | 'night' | 'allday';
export type Coping = 'talk' | 'keep';
export type Topic =
  | 'work'
  | 'studies'
  | 'family'
  | 'love'
  | 'friends'
  | 'money'
  | 'health'
  | 'myself'
  | 'future'
  | 'everything';
export type DailyMinutes = 2 | 5 | 10;

/** Everything Libo learns during onboarding. Used to pick prompts, stories and the knock time. */
export type OnboardingAnswers = {
  name: string;
  reason: Reason | null;
  /** 1 (light) to 10 (heavy). */
  heaviness: number;
  loudest: Loudest | null;
  coping: Coping | null;
  topics: Topic[];
  dailyMinutes: DailyMinutes | null;
};

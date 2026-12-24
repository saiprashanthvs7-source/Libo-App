import { clock, daysInMonth, monthName } from '@/lib/date';

import { knockTimeFor, labelOf } from './options';
import type { OnboardingAnswers } from './types';

/** "work and the future", "work, money and myself", or "everything on your mind". */
export function topicPhrase(answers: OnboardingAnswers): string {
  const t = answers.topics.filter((x) => x !== 'everything');
  if (t.length === 0) return 'everything on your mind';
  const words = t.slice(0, 3).map((x) => {
    const l = labelOf.topic(x);
    return l === 'The future' ? 'the future' : l.toLowerCase();
  });
  if (words.length === 1) return words[0] ?? '';
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** Echoes what she said brought her here (the first question). */
export function reasonPhrase(answers: OnboardingAnswers): string {
  switch (answers.reason) {
    case 'night':
      return 'a mind that won’t switch off';
    case 'lighter':
      return 'lighter evenings after hard days';
    case 'quiet':
      return 'quiet minutes for yourself';
    case 'understand':
      return 'understanding yourself';
    case 'cat':
      return 'you (and the cat)';
    default:
      return 'what you’re going through';
  }
}

/** The five lines on the "Building your wall" checklist, built from the answers. */
export function buildingSteps(answers: OnboardingAnswers, now: Date = new Date()): string[] {
  const knock = knockTimeFor(answers.loudest);
  return [
    `Hanging ${daysInMonth(now)} pockets for ${monthName(now)}`,
    `Setting a ${clock(knock.hour, knock.minute)} knock (${knock.why})`,
    `Choosing 5 stories for ${reasonPhrase(answers)}`,
    `Picking cards about ${topicPhrase(answers)}`,
    `Saving you ${answers.dailyMinutes ?? 5} minutes of Me time`,
  ];
}

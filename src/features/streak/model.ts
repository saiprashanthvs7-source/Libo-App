import { addDays, daysBetween, localDay, startOfWeek } from '@/lib/date';

export type StreakState = {
  /** Days in a row, ending today (if lit) or yesterday. Rest days keep the chain. */
  current: number;
  best: number;
  todayLit: boolean;
  /** The streak is alive but today still needs a line. */
  atRisk: boolean;
};

/**
 * Streak from the set of lit days (a note or a mood on that day) plus rest days.
 * A rest day bridges one missed day; the user gets one per week (see `planRestDay`).
 */
export function computeStreak(
  litDays: string[],
  restDays: string[],
  today: Date = new Date(),
): StreakState {
  const lit = new Set(litDays);
  const rest = new Set(restDays);
  const todayKey = localDay(today);
  const todayLit = lit.has(todayKey);

  let cursor = todayLit ? today : addDays(today, -1);
  let current = 0;
  for (;;) {
    const key = localDay(cursor);
    if (lit.has(key)) current += 1;
    else if (!rest.has(key)) break;
    cursor = addDays(cursor, -1);
    if (current > 3650) break;
  }

  // Best run anywhere in history.
  const sorted = [...lit].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of sorted) {
    if (prev) {
      const gap = daysBetween(prev, key);
      const bridged = gap === 2 && rest.has(localDay(addDays(new Date(`${prev}T12:00:00`), 1)));
      run = gap === 1 || bridged ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = key;
  }

  return { current, best: Math.max(best, current), todayLit, atRisk: current > 0 && !todayLit };
}

/**
 * On the first open of a day: if exactly yesterday was missed, the day before
 * was lit, and no rest day was used this week, yesterday becomes a rest day.
 * Returns the day key to add, or null.
 */
export function planRestDay(
  litDays: string[],
  restDays: string[],
  today: Date = new Date(),
): string | null {
  const lit = new Set(litDays);
  const yesterday = localDay(addDays(today, -1));
  const dayBefore = localDay(addDays(today, -2));
  if (lit.has(yesterday) || restDays.includes(yesterday) || !lit.has(dayBefore)) return null;
  const weekStart = localDay(startOfWeek(addDays(today, -1)));
  const usedThisWeek = restDays.some((d) => d >= weekStart && d <= yesterday);
  return usedThisWeek ? null : yesterday;
}

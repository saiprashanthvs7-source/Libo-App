/** Calendar day in the user's own timezone, e.g. "2026-12-22". Streaks are counted on this. */
export function localDay(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** "Tue, 22 Dec · 9:41 PM" */
export function noteStamp(d: Date = new Date()): string {
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} · ${clock(d.getHours(), d.getMinutes())}`;
}

/** "9:30 PM" */
export function clock(hour: number, minute: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

export const monthName = (d: Date = new Date()) => MONTHS_LONG[d.getMonth()] ?? '';
export const daysInMonth = (d: Date = new Date()) =>
  new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

/** The 7 days of the current week starting on the day of the first note. */
export function weekFrom(start: Date = new Date()): { key: string; label: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { key: localDay(d), label: WEEKDAYS[d.getDay()] ?? '' };
  });
}

/** Parse "YYYY-MM-DD" as local midnight. */
export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Whole calendar days from a to b (b later → positive). */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);
}

/** Monday of the week that contains `d`. */
export function startOfWeek(d: Date = new Date()): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (x.getDay() + 6) % 7;
  return addDays(x, -offset);
}

/** Mon → Sun of the current week, with keys and short labels. */
export function currentWeek(d: Date = new Date()): { key: string; label: string; date: Date }[] {
  const mon = startOfWeek(d);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(mon, i);
    return { key: localDay(day), label: WEEKDAYS[day.getDay()] ?? '', date: day };
  });
}

/** "Tue, 1 Dec" */
export function shortDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** "TUE 1 · 9:41 PM" for compact list rows. */
export function listStamp(d: Date): string {
  return `${(WEEKDAYS[d.getDay()] ?? '').toUpperCase()} ${d.getDate()} · ${clock(d.getHours(), d.getMinutes())}`;
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'late';

export function dayPart(d: Date = new Date()): DayPart {
  const h = d.getHours();
  if (h >= 23 || h < 4) return 'late';
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

/** "m:ss" */
export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

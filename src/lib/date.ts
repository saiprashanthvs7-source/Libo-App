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

import type { LiboReply, MoodLog, Note } from '@/features/journal/store';
import { countLowToCalm } from '@/features/journal/store';
import { computeStreak } from '@/features/streak/model';
import { daysBetween, localDay } from '@/lib/date';

import { isKindNote, type ProgressSnapshot } from './paws';

export type SnapshotInput = {
  notes: Note[];
  moodLogs: MoodLog[];
  litDays: string[];
  restDays: string[];
  sessions: { seconds: number; localDay: string }[];
  finished: Record<string, string>;
  saved: string[];
  replies?: LiboReply[];
};

/** Everything the paw rules read, worked out from the stores. Pure, so it can be tested. */
export function buildSnapshot(i: SnapshotInput): ProgressSnapshot {
  const notes = i.notes.filter((n) => !n.flagged);
  const streak = computeStreak(i.litDays, i.restDays);
  const hours = notes.map((n) => new Date(n.createdAt).getHours());

  const perDay = new Map<string, number>();
  for (const n of notes) perDay.set(n.localDay, (perDay.get(n.localDay) ?? 0) + 1);

  const noteDays = new Set(notes.map((n) => n.localDay));
  const storyDays = new Set(Object.values(i.finished).map((iso) => localDay(new Date(iso))));
  const meDays = new Set(i.sessions.filter((s) => s.seconds >= 60).map((s) => s.localDay));
  const fullDays = [...noteDays].filter((d) => storyDays.has(d) && meDays.has(d)).length;

  const lit = [...new Set(i.litDays)].sort();
  let comebacks = 0;
  for (let k = 1; k < lit.length; k++) {
    if (daysBetween(lit[k - 1]!, lit[k]!) >= 2) comebacks += 1;
  }

  return {
    notesWritten: i.notes.length,
    kindNotes: notes.filter((n) => isKindNote(`${n.title} ${n.body}`)).length,
    storiesSaved: i.saved.length,
    storiesFinished: Object.keys(i.finished).length,
    meTimeSessions: i.sessions.filter((s) => s.seconds >= 60).length,
    bestMeTimeSeconds: i.sessions.reduce((m, s) => Math.max(m, Math.min(s.seconds, 3600)), 0),
    meTimeMinutes: Math.floor(i.sessions.reduce((sum, s) => sum + s.seconds, 0) / 60),
    streak: Math.max(streak.current, streak.best),
    voiceNotes: 0,
    lowToCalm: countLowToCalm(i.notes, i.moodLogs),
    moodCheckIns: i.moodLogs.length + notes.filter((n) => n.mood).length,
    nightNotes: hours.filter((h) => h >= 22 || h < 4).length,
    morningNotes: hours.filter((h) => h >= 5 && h < 9).length,
    mostNotesInADay: Math.max(0, ...perDay.values()),
    fullDays,
    comebacks,
  };
}

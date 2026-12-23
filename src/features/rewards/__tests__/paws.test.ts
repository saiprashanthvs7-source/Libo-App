import { needsSupport } from '@/features/safety/detect';

import { isKindNote, newlyEarned, nextPaw, PAWS, type ProgressSnapshot } from '../model/paws';

const zero: ProgressSnapshot = {
  notesWritten: 0,
  kindNotes: 0,
  storiesSaved: 0,
  storiesFinished: 0,
  meTimeSessions: 0,
  bestMeTimeSeconds: 0,
  streak: 0,
  voiceNotes: 0,
  lowToCalm: 0,
  meTimeMinutes: 0,
  moodCheckIns: 0,
  nightNotes: 0,
  morningNotes: 0,
  mostNotesInADay: 0,
  fullDays: 0,
  comebacks: 0,
};

describe('paws', () => {
  it('earns Yo! for the first note', () => {
    expect(newlyEarned({ ...zero, notesWritten: 1, streak: 1 }, [])).toEqual(['yo']);
  });

  it('earns Thumbs up only after a full five minutes', () => {
    expect(newlyEarned({ ...zero, bestMeTimeSeconds: 299 }, [])).not.toContain('thumbs-up');
    expect(newlyEarned({ ...zero, bestMeTimeSeconds: 300, meTimeSessions: 1 }, [])).toContain(
      'thumbs-up',
    );
  });

  it('never awards the unavailable voice paw', () => {
    expect(newlyEarned({ ...zero, voiceNotes: 5 }, [])).not.toContain('mic-drop');
  });

  it('climbs gently: thirty paws, tiers never go backwards', () => {
    expect(PAWS).toHaveLength(30);
    for (let i = 1; i < PAWS.length; i++) {
      expect(PAWS[i]!.tier).toBeGreaterThanOrEqual(PAWS[i - 1]!.tier);
    }
  });

  it('gives early paws for the first small steps', () => {
    const fresh = newlyEarned({ ...zero, moodCheckIns: 1, meTimeSessions: 1 }, []);
    expect(fresh).toEqual(expect.arrayContaining(['boop', 'peekaboo']));
  });

  it('points a new user at the first note', () => {
    expect(nextPaw(zero, [])?.id).toBe('yo');
  });

  it('spots kind notes', () => {
    expect(isKindNote('I handled today better than I thought I would.')).toBe(true);
    expect(isKindNote('Work is too much.')).toBe(false);
  });
});

describe('safety check', () => {
  it('flags crisis language', () => {
    expect(needsSupport('Some days I want to die')).toBe(true);
    expect(needsSupport('The meeting killed me lol')).toBe(false);
  });
});

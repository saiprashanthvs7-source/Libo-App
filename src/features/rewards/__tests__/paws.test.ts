import { needsSupport } from '@/features/safety/detect';

import { isKindNote, newlyEarned, nextPaw, type ProgressSnapshot } from '../model/paws';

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

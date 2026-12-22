import { PAWS } from '@/features/rewards/model/paws';

import { selectPrime, type PrimeInput } from '../model/prime';

const base: PrimeInput = {
  notesCount: 3,
  noteToday: false,
  storyToday: false,
  meTimeToday: false,
  pendingPaw: null,
  draft: null,
  pausedToday: null,
  dayPart: 'evening',
  nextPaw: { paw: PAWS[4]!, have: 2, need: 3 },
  todayStoryId: null,
};

describe('selectPrime', () => {
  it('asks a brand-new user for their first note', () => {
    expect(selectPrime({ ...base, notesCount: 0, nextPaw: null }).kind).toBe('first-note');
  });
  it('shows a waiting paw before anything else', () => {
    expect(selectPrime({ ...base, pendingPaw: 'yo' }).kind).toBe('paw-ready');
  });
  it('primes the next paw when today is blank', () => {
    expect(selectPrime(base).kind).toBe('reward');
  });
  it('winds down late at night', () => {
    expect(selectPrime({ ...base, dayPart: 'late' }).kind).toBe('wind-down');
  });
  it('walks note → story → Me time → done', () => {
    const today = { ...base, noteToday: true, todayStoryId: 'loud-at-night' };
    expect(selectPrime(today).kind).toBe('story');
    expect(selectPrime({ ...today, storyToday: true }).kind).toBe('metime');
    expect(selectPrime({ ...today, storyToday: true, meTimeToday: true }).kind).toBe('done');
  });
});

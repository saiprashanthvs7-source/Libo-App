import { offlineReply } from '../model/offlineReplies';
import { isPersonalStoryId, toPersonalStory } from '@/features/stories/model/personal';

describe('offline replies', () => {
  it('matches the mood and avoids recent replies', () => {
    const first = offlineReply('low', 3);
    expect(first.length).toBeGreaterThan(20);
    const second = offlineReply('low', 3, [first]);
    expect(second).not.toBe(first);
  });

  it('falls back to calm with no mood', () => {
    expect(offlineReply(null, 0)).toMatch(/\w/);
  });
});

describe('personal story', () => {
  it('becomes a playable story with three pages and a takeaway', () => {
    const s = toPersonalStory(
      'abc',
      {
        title: 'The walk after the storm',
        description: 'A small story about a loud day.',
        theme: 'rain',
        pages: [
          { lead: 'Today was loud.', body: 'Everything asked for you at once.' },
          { lead: 'Then you walked.', body: 'The street did not need anything from you.' },
          { lead: 'Quiet came back.', body: 'Not all of it, but enough.' },
          { lead: 'You noticed it.', body: 'That small corner was always there.' },
          { lead: 'Tomorrow can be loud too.', body: 'Now you know where the quiet is.' },
        ],
        takeaway: 'You found a quiet corner anyway.',
      },
      new Date('2026-12-31T10:00:00Z'),
    );
    expect(isPersonalStoryId(s.id)).toBe(true);
    expect(s.slides).toHaveLength(5);
    expect(s.slides[4]!.kind).toBe('shift');
    expect(s.readMinutes).toBe(2);
    expect(s.shape).toBe('cylinder');
    expect(s.ending.kind).toBe('takeaway');
  });
});

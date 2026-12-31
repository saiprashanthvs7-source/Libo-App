import type { Story, StoryShapeName } from './catalog';

/** What the libo-reply function returns for the story part. */
export type AiStory = {
  title: string;
  description: string;
  theme: 'rain' | 'night' | 'sunrise' | 'path' | 'sea' | 'home' | 'spark';
  pages: { lead: string; body: string }[];
  takeaway: string;
};

const SHAPE: Record<AiStory['theme'], StoryShapeName> = {
  rain: 'cylinder',
  night: 'sphere',
  sunrise: 'pyramid',
  path: 'stack',
  sea: 'sphere',
  home: 'cube',
  spark: 'pyramid',
};

export const PERSONAL_PREFIX = 'mine-';
export const personalStoryId = (noteId: string) => `${PERSONAL_PREFIX}${noteId}`;
export const isPersonalStoryId = (id: string) => id.startsWith(PERSONAL_PREFIX);

/** Turns Libo's written story into the same shape as library stories, so the reader plays it. */
export function toPersonalStory(noteId: string, ai: AiStory, when: Date): Story {
  const day = when.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return {
    id: personalStoryId(noteId),
    topic: 'For you',
    title: ai.title,
    description: ai.description,
    author: 'Written by Libo for you',
    readMinutes: ai.pages.length > 4 ? 2 : 1,
    shape: SHAPE[ai.theme] ?? 'stack',
    tags: [],
    slides: ai.pages.slice(0, 6).map((p, i, all) => ({
      // the last page is the turn of the story
      kind: i === all.length - 1 ? 'shift' : 'idea',
      lead: p.lead,
      body: p.body,
    })),
    ending: { kind: 'takeaway', text: ai.takeaway, source: `From your note · ${day}` },
  };
}

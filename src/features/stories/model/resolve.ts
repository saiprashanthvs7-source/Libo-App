import { useJournalStore } from '@/features/journal/store';

import { STORY_BY_ID, type Story } from './catalog';
import { isPersonalStoryId } from './personal';

/** Finds a library story or a story Libo wrote for one of the user's notes. */
export function getStory(id: string | undefined): Story | undefined {
  if (!id) return undefined;
  if (!isPersonalStoryId(id)) return STORY_BY_ID[id];
  return useJournalStore.getState().replies.find((r) => r.personal?.id === id)?.personal;
}

/** The story to lead with for a reply: Libo's own one when there is one. */
export function replyStory(reply: { storyId: string; personal?: Story } | undefined) {
  if (!reply) return undefined;
  return reply.personal ?? STORY_BY_ID[reply.storyId];
}

import type { OnboardingAnswers } from '@/features/onboarding/model/types';
import type { Story } from '@/features/stories/model/catalog';
import { toPersonalStory } from '@/features/stories/model/personal';
import { pickStoryForNote } from '@/features/stories/services/pickStories';

import type { Mood } from '../model/mood';
import { offlineReply } from '../model/offlineReplies';
import type { Note } from '../store';

import { requestAiReply, type AiSkip } from './aiReply';

export type GeneratedReply = {
  text: string;
  /** Library story matched to the note (always there). */
  story: Story;
  /** Story Libo wrote for this note, when the reply is personal. */
  personal?: Story;
  source: 'ai' | 'offline';
  /** The server's safety check asked for the support screen instead of a reply. */
  safety: boolean;
  /** Why the reply is offline, if it is. */
  skip?: AiSkip;
};

/**
 * Libo's reply for a note. When personal replies are on and the user is signed in,
 * the libo-reply Edge Function writes a reply and a short story for this exact note.
 * Otherwise (offline, turned off, daily limit, any error) Libo answers from its
 * built-in replies, so it's never silent.
 */
export async function generateLiboReply(
  note: Note,
  answers: OnboardingAnswers,
  opts: { recentStoryIds?: string[]; recentTexts?: string[]; recentMoods?: Mood[] } = {},
): Promise<GeneratedReply> {
  const mood = note.mood ?? 'calm';
  const story = pickStoryForNote(`${note.title} ${note.body}`, answers, {
    mood,
    recent: opts.recentStoryIds,
  });

  const ai = await requestAiReply({
    title: note.title,
    body: note.body,
    mood: note.mood,
    name: answers.name || undefined,
    recentMoods: opts.recentMoods,
  });
  if (ai.ok) {
    return {
      text: ai.value.reply,
      story,
      personal: toPersonalStory(note.id, ai.value.story, new Date(note.createdAt)),
      source: 'ai',
      safety: ai.value.safety,
    };
  }

  const text = offlineReply(note.mood, note.body.length + note.title.length, opts.recentTexts);
  return { text, story, source: 'offline', safety: false, skip: ai.skip };
}

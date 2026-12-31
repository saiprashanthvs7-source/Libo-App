import { useAuthStore } from '@/features/auth/store';
import { useSettingsStore } from '@/features/settings/store';
import type { AiStory } from '@/features/stories/model/personal';
import { localDay } from '@/lib/date';
import { isBackendConfigured, supabase } from '@/lib/supabase';

import type { Mood } from '../model/mood';

export type AiReply = { safety: boolean; reply: string; story: AiStory; remaining: number | null };

/** Why a personal reply wasn't written; the caller falls back to Libo's built-in replies. */
export type AiSkip =
  | 'off' // personal replies not turned on (or not asked yet)
  | 'signed-out' // no real account, e.g. during onboarding
  | 'limit' // today's allowance is used
  | 'not-configured' // the server has no AI key yet
  | 'failed'; // network, timeout or AI error

const TIMEOUT_MS = 12000;

/** True when a personal reply could be written for the next note (ignores the daily limit). */
export function aiAvailable(): boolean {
  const session = useAuthStore.getState().session;
  return isBackendConfigured && supabase != null && session != null && !session.local;
}

/**
 * Asks the libo-reply Edge Function for a reply and a story written for this note.
 * The note goes to the server only for this request and is never stored there.
 */
export async function requestAiReply(input: {
  title: string;
  body: string;
  mood: Mood | null;
  name?: string;
  recentMoods?: Mood[];
}): Promise<{ ok: true; value: AiReply } | { ok: false; skip: AiSkip }> {
  const { aiReplies, smartReplies } = useSettingsStore.getState();
  if (!aiReplies || !smartReplies) return { ok: false, skip: 'off' };
  if (!aiAvailable() || !supabase) return { ok: false, skip: 'signed-out' };

  const call = supabase.functions.invoke<AiReply>('libo-reply', {
    body: { ...input, day: localDay() },
  });
  const timeout = new Promise<'timeout'>((r) => setTimeout(() => r('timeout'), TIMEOUT_MS));
  try {
    const res = await Promise.race([call, timeout]);
    if (res === 'timeout') return { ok: false, skip: 'failed' };
    if (res.error) {
      const status = (res.error as { context?: { status?: number } }).context?.status;
      if (status === 429) return { ok: false, skip: 'limit' };
      if (status === 503) return { ok: false, skip: 'not-configured' };
      return { ok: false, skip: 'failed' };
    }
    const v = res.data;
    if (!v?.reply || !v.story?.pages?.length) return { ok: false, skip: 'failed' };
    return { ok: true, value: v };
  } catch {
    return { ok: false, skip: 'failed' };
  }
}

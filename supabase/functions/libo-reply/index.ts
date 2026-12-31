// Libo's personal reply: reads one note, asks Claude for a short reply and a tiny
// story written for that note, and sends both back. Nothing about the note is
// stored or logged here; only a daily count lives in public.ai_usage.
//
// Secrets (Supabase → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY  required. Without it the function answers "not_configured"
//                      and the app uses Libo's offline replies.
//   LIBO_MODEL         optional, defaults to claude-haiku-5-5.
import { createClient } from 'npm:@supabase/supabase-js@2';

const MODEL = Deno.env.get('LIBO_MODEL') ?? 'claude-haiku-5-5';
const MAX_NOTE = 4000;
const MOODS = ['calm', 'good', 'low', 'anxious', 'angry', 'tired'];
const THEMES = ['rain', 'night', 'sunrise', 'path', 'sea', 'home', 'spark'];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });

const SYSTEM = `You are Libo, a small black cat who lives in a journaling app and reads the user's note.
Write like a warm, calm friend: plain words, short sentences, no therapy jargon, no lists, no advice unless the note asks for it, no diagnosing, no emojis. Never claim to be human. Speak to the user as "you".

Reply: 2 to 4 sentences, under 60 words. Mention one specific thing from the note so it's clear you read it. End gently, without a question unless it really helps.

Story: a short, original story written only for this note, as 5 or 6 pages, then one takeaway line. Give it a gentle arc: start where they are today, notice what's really going on, then end on a small shift they can carry into tomorrow. It can be a small scene, a metaphor or a gentle reframe drawn from what they wrote; each page should move the story forward, not repeat it. Keep it hopeful but honest. Don't quote real people or invent facts or studies.

Safety: if the note suggests the person may harm themselves or others, is in danger, or is being abused, set safety to true. Then the reply must be short, kind and serious: say you're glad they wrote it and that they deserve real support right now. Still fill the story fields briefly; the app won't show them.

Write in the same language the note is written in.`;

const TOOL = {
  name: 'write_reply',
  description: "Libo's reply and personal story for the note.",
  input_schema: {
    type: 'object',
    properties: {
      safety: { type: 'boolean', description: 'True if the note suggests risk of harm or danger.' },
      reply: { type: 'string', description: '2-4 sentences, under 60 words.' },
      story: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Up to 7 words.' },
          description: { type: 'string', description: 'One line, up to 14 words.' },
          theme: { type: 'string', enum: THEMES },
          pages: {
            type: 'array',
            minItems: 5,
            maxItems: 6,
            items: {
              type: 'object',
              properties: {
                lead: { type: 'string', description: 'Up to 12 words.' },
                body: { type: 'string', description: 'Up to 30 words.' },
              },
              required: ['lead', 'body'],
            },
          },
          takeaway: { type: 'string', description: 'Up to 20 words.' },
        },
        required: ['title', 'description', 'theme', 'pages', 'takeaway'],
      },
    },
    required: ['safety', 'reply', 'story'],
  },
};

type Body = {
  title?: string;
  body?: string;
  mood?: string | null;
  name?: string;
  recentMoods?: string[];
  day?: string;
};

const clip = (s: unknown, n: number) => (typeof s === 'string' ? s.slice(0, n).trim() : '');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json(405, { error: 'method' });

  const auth = req.headers.get('Authorization');
  if (!auth) return json(401, { error: 'auth' });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: auth } } },
  );
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return json(401, { error: 'auth' });

  let input: Body;
  try {
    input = await req.json();
  } catch {
    return json(400, { error: 'body' });
  }
  const title = clip(input.title, 200);
  const text = clip(input.body, MAX_NOTE);
  if (!title && !text) return json(400, { error: 'empty' });
  const mood = MOODS.includes(input.mood ?? '') ? input.mood : null;
  const name = clip(input.name, 40);
  const recent = (input.recentMoods ?? []).filter((m) => MOODS.includes(m)).slice(0, 5);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(input.day ?? '') ? input.day : undefined;

  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return json(503, { error: 'not_configured' });

  const { data: left, error: claimError } = await supabase.rpc('claim_ai_reply', day ? { user_day: day } : {});
  if (claimError) return json(500, { error: 'usage' });
  if (left === -1) return json(429, { error: 'limit' });

  const refund = () => supabase.rpc('refund_ai_reply', day ? { user_day: day } : {});

  const userMsg = [
    name ? `Their name: ${name}` : null,
    mood ? `Mood they picked: ${mood}` : null,
    recent.length ? `Moods of their last few notes: ${recent.join(', ')}` : null,
    '',
    '<note>',
    title ? `Title: ${title}` : null,
    text,
    '</note>',
  ]
    .filter((l) => l !== null)
    .join('\n');

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1400,
        system: SYSTEM,
        tools: [TOOL],
        tool_choice: { type: 'tool', name: 'write_reply' },
        messages: [{ role: 'user', content: userMsg }],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) {
      // log the status only, never the note
      console.error('anthropic status', res.status);
      await refund();
      return json(502, { error: 'ai' });
    }
    const data = await res.json();
    const out = data?.content?.find((c: { type: string }) => c.type === 'tool_use')?.input;
    if (!out?.reply || !Array.isArray(out?.story?.pages) || out.story.pages.length < 3) {
      await refund();
      return json(502, { error: 'ai_shape' });
    }
    const story = out.story;
    return json(200, {
      safety: Boolean(out.safety),
      reply: clip(out.reply, 600),
      story: {
        title: clip(story.title, 80),
        description: clip(story.description, 140),
        theme: THEMES.includes(story.theme) ? story.theme : 'path',
        pages: story.pages.slice(0, 6).map((p: { lead?: string; body?: string }) => ({
          lead: clip(p.lead, 120),
          body: clip(p.body, 260),
        })),
        takeaway: clip(story.takeaway, 200),
      },
      remaining: typeof left === 'number' ? left : null,
    });
  } catch {
    await refund();
    return json(502, { error: 'ai' });
  }
});

/**
 * A conservative, on-device check for notes that may signal crisis. When it
 * matches, Libo shows the support screen instead of a normal reply, and no paw,
 * story or upsell appears that night. Phase 3 adds a server-side classifier;
 * this list stays as the offline fallback. False positives are acceptable here:
 * the support screen is gentle and the note is still saved.
 */
const PHRASES = [
  'kill myself',
  'killing myself',
  'end my life',
  'ending my life',
  'end it all',
  'want to die',
  'wanna die',
  'wish i was dead',
  'wish i were dead',
  'better off dead',
  'better off without me',
  'no reason to live',
  'nothing to live for',
  'suicide',
  'suicidal',
  'hurt myself',
  'harm myself',
  'self harm',
  'self-harm',
  'cut myself',
  'cutting myself',
  "don't want to be here anymore",
  'don’t want to be here anymore',
  "can't go on",
  'can’t go on',
  'take my own life',
];

export function needsSupport(text: string): boolean {
  const t = text.toLowerCase().replace(/\s+/g, ' ');
  return PHRASES.some((p) => t.includes(p));
}

/** India-first resources (Libo's launch market), with a global fallback line. */
export const SUPPORT_LINES = [
  { name: 'Tele-MANAS', detail: '24/7 · free · many Indian languages', phone: '14416' },
  { name: 'Emergency', detail: 'If you are in danger right now', phone: '112' },
];

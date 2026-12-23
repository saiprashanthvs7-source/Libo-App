/** Friendly placeholder names Libo offers on the name screen. She can shuffle or type her own. */
export const SUGGESTED_NAMES = [
  'Sunny',
  'Pebble',
  'Maple',
  'Mochi',
  'Juniper',
  'Biscuit',
  'Nova',
  'Kiki',
  'Robin',
  'Indie',
  'Clover',
  'Wren',
] as const;

/** The next suggestion after `current`, skipping to a random different one. */
export function shuffleName(current: string, random: number = Math.random()): string {
  const pool = SUGGESTED_NAMES.filter((n) => n !== current);
  return pool[Math.floor(random * pool.length)] ?? SUGGESTED_NAMES[0];
}

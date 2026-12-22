/**
 * Libo palette (Stoic UI). Every colour in the app comes from here —
 * never hard-code hex values in components.
 */
export const colors = {
  white: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#EEEEF0',
  surfaceMuted: '#F5F5F7',
  iconWell: '#F6F6F6',
  backButton: '#F2F2F2',

  ink: '#111111',
  inkSoft: '#3A3A3C',
  inkMuted: '#636366',
  inkQuiet: '#8E8E93',

  black: '#161616',
  blackRaised: '#1C1C1E',
  blackSoft: '#2A2A2C',
  blackLine: '#2E2E31',

  line: '#C7C7CC',
  lineSoft: '#DCDCE1',
  divider: '#E3E3E8',

  cream: '#F2EBDD',
  heart: '#F12D49',
  success: '#34C759',
  sparkle: '#FCBC07',
} as const;

export type ColorToken = keyof typeof colors;

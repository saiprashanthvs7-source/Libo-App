import type { TextStyle } from 'react-native';

/** Font family names registered in `src/app/_layout.tsx`. */
export const fonts = {
  display: 'BricolageGrotesque_700Bold',
  displaySemi: 'BricolageGrotesque_600SemiBold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemi: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
  bodyHeavy: 'Manrope_800ExtraBold',
} as const;

/** Type scale taken from the Figma flow (393 × 852 frames). */
export const type = {
  hero: { fontFamily: fonts.display, fontSize: 30, lineHeight: 35 },
  title: { fontFamily: fonts.displaySemi, fontSize: 28, lineHeight: 34 },
  titleBold: { fontFamily: fonts.display, fontSize: 28, lineHeight: 33 },
  heading: { fontFamily: fonts.display, fontSize: 20, lineHeight: 25 },
  cardTitle: { fontFamily: fonts.display, fontSize: 16, lineHeight: 19 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodySmall: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 20 },
  button: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  eyebrow: { fontFamily: fonts.bodyHeavy, fontSize: 11, lineHeight: 14, letterSpacing: 0.9 },
  quote: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 24 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/components/ui';
import { PAGE_PADDING } from '@/theme';

import { TopBar } from './TopBar';

type Props = {
  art: ReactNode;
  title: string;
  body?: string;
  /** Small line above the title, e.g. a quote attribution. */
  quote?: { text: string; source: string; paraphrased?: boolean };
  ctaLabel: string;
  onContinue: () => void;
  onBack?: () => void;
  footer?: ReactNode;
};

/**
 * Explainer and quote screens: art on top, words below, one button.
 * Text arrives in two soft beats so the screen reads like Libo is talking.
 */
export function StoryLayout({
  art,
  title,
  body,
  quote,
  ctaLabel,
  onContinue,
  onBack,
  footer,
}: Props) {
  return (
    <Screen>
      <TopBar onBack={onBack} />
      <View style={styles.art}>{art}</View>
      <View style={styles.words}>
        {quote && (
          <Animated.View entering={FadeIn.duration(600).delay(200)} style={styles.quote}>
            <AppText variant="quote" color="inkSoft">
              {quote.paraphrased ? quote.text : `“${quote.text}”`}
            </AppText>
            <AppText variant="caption" color="inkQuiet">
              {quote.source}
            </AppText>
          </Animated.View>
        )}
        <Animated.View
          entering={FadeInDown.duration(500).delay(quote ? 700 : 250)}
          style={styles.titleBlock}
        >
          <AppText variant={quote ? 'heading' : 'titleBold'} accessibilityRole="header">
            {title}
          </AppText>
          {body ? (
            <AppText variant="body" color="inkMuted">
              {body}
            </AppText>
          ) : null}
        </Animated.View>
      </View>
      <Animated.View
        entering={FadeIn.duration(400).delay(quote ? 1100 : 600)}
        style={styles.footer}
      >
        {footer}
        <Button label={ctaLabel} onPress={onContinue} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  art: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: PAGE_PADDING },
  words: { paddingHorizontal: PAGE_PADDING, gap: 18 },
  quote: { gap: 8 },
  titleBlock: { gap: 8 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingTop: 24, paddingBottom: 12, gap: 12 },
});

import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/components/ui';
import { PAGE_PADDING } from '@/theme';

import { CatLedge } from './CatLedge';
import { TopBar } from './TopBar';

type Props = {
  title: string;
  subtitle?: string;
  progress?: number | null;
  onBack?: () => void;
  /** Next button label; the button only appears once `canContinue` is true. */
  ctaLabel?: string;
  canContinue: boolean;
  onContinue: () => void;
  showCat?: boolean;
  children: ReactNode;
  scroll?: boolean;
};

/** Shared shell for every onboarding question: back + progress, cat on a ledge, title, answers, Next. */
export function QuestionLayout({
  title,
  subtitle,
  progress,
  onBack,
  ctaLabel = 'Next',
  canContinue,
  onContinue,
  showCat = true,
  children,
  scroll = false,
}: Props) {
  const Body = scroll ? ScrollView : View;
  return (
    <Screen>
      <TopBar onBack={onBack} progress={progress} />
      <Body
        style={styles.body}
        {...(scroll
          ? { contentContainerStyle: styles.scrollContent, showsVerticalScrollIndicator: false }
          : {})}
      >
        {showCat && <CatLedge />}
        <Animated.View entering={FadeInDown.duration(420).delay(80)} style={styles.head}>
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="bodySmall" color="inkMuted">
              {subtitle}
            </AppText>
          ) : null}
        </Animated.View>
        <Animated.View entering={FadeIn.duration(400).delay(220)} style={styles.answers}>
          {children}
        </Animated.View>
      </Body>
      <View style={styles.footer}>
        {canContinue && (
          <Animated.View
            entering={FadeInDown.springify().damping(18)}
            exiting={FadeOutDown.duration(150)}
          >
            <Button label={ctaLabel} onPress={onContinue} />
          </Animated.View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  head: { paddingHorizontal: PAGE_PADDING, marginTop: 20, gap: 6 },
  answers: { paddingHorizontal: PAGE_PADDING, marginTop: 24 },
  footer: {
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 12,
    height: 80,
    justifyContent: 'flex-end',
  },
});

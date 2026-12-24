import { router } from 'expo-router';
import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Icon, IconButton, Screen } from '@/components/ui';
import { addDays, shortDate } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { topicPhrase } from '@/features/onboarding/model/summary';
import { selectAnswers, useOnboardingStore } from '@/features/onboarding/store';
import type { OnboardingAnswers } from '@/features/onboarding/model/types';

import { useSettingsStore, type Plan } from '../store';

/**
 * Benefit lines, written as results and echoing her onboarding answers (free tier
 * stays generous).
 */
export function plusBenefits(a: OnboardingAnswers) {
  return [
    {
      icon: 'book' as const,
      title: 'A story for every note you write',
      sub: `About ${topicPhrase(a)}. Free gets one a week.`,
    },
    {
      icon: 'music' as const,
      title: `Me time that fits your ${a.dailyMinutes ?? 5} minutes`,
      sub: 'Every sound and length: 3, 5 or 10 minutes',
    },
    {
      icon: 'calendar' as const,
      title: 'See how far you’ve come',
      sub: 'A monthly look-back of your wall · coming soon',
    },
  ];
}

/** The headline repeats what she said brought her to Libo. */
function headlineFor(a: OnboardingAnswers): string {
  const name = a.name ? `, ${a.name}` : '';
  switch (a.reason) {
    case 'night':
      return `Quieter nights${name}, starting tonight.`;
    case 'lighter':
      return `Lighter evenings${name}, even after hard days.`;
    case 'quiet':
      return `A few minutes that are yours${name}, every day.`;
    case 'understand':
      return `Understand yourself a little more${name}, every day.`;
    default:
      return `Everything Libo can do for you${name}.`;
  }
}

export const FREE_FOREVER = [
  'All your notes and Libo’s replies',
  'Paws, streak and mood history',
  'Me time with 3 sounds',
  'Every story in the collections',
];

/**
 * Libo+ paywall (one component for every entry point). Purchases are a stub
 * until RevenueCat is wired; the copy and plan cards are final.
 *
 * `onDone` is used at the end of onboarding, where closing or starting the trial
 * carries on to sign-up instead of going back.
 */
export function PlusScreen({ onDone }: { onDone?: () => void } = {}) {
  const leave = onDone ?? (() => router.back());
  const [plan, setPlan] = useState<Plan>('yearly');
  const setPlus = useSettingsStore((s) => s.setPlus);
  const trialEnds = addDays(new Date(), 7);
  const answers = useOnboardingStore(useShallow(selectAnswers));
  const benefits = plusBenefits(answers);

  const start = () => {
    haptics.success();
    setPlus({
      plan,
      since: new Date().toISOString(),
      trialEnds: plan === 'yearly' ? trialEnds.toISOString() : undefined,
    });
    leave();
  };

  return (
    <Screen>
      <View style={styles.top}>
        <IconButton name="close" label="Not now" onPress={leave} />
        <Pressable accessibilityRole="button" onPress={leave} hitSlop={10}>
          <AppText variant="caption" color="inkQuiet">
            Restore
          </AppText>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.duration(400)} style={styles.head}>
          <AppText variant="eyebrow" color="inkQuiet">
            LIBO+
          </AppText>
          <AppText variant="titleBold">{headlineFor(answers)}</AppText>
        </Animated.View>

        <View style={styles.benefits}>
          {benefits.map((b) => (
            <View key={b.title} style={styles.benefit}>
              <View style={styles.bIcon}>
                <Icon name={b.icon} size={18} />
              </View>
              <View style={styles.flex}>
                <AppText variant="label">{b.title}</AppText>
                <AppText variant="caption" color="inkQuiet">
                  {b.sub}
                </AppText>
              </View>
            </View>
          ))}
        </View>

        <PlanCard
          selected={plan === 'yearly'}
          onPress={() => setPlan('yearly')}
          title="Yearly · 7 days free"
          price="₹1,499/year · about ₹4 a day"
          side="₹125/mo"
          tag="50% OFF"
        />
        <PlanCard
          selected={plan === 'monthly'}
          onPress={() => setPlan('monthly')}
          title="Monthly"
          price="Billed monthly · no trial"
          side="₹249/mo"
        />

        {plan === 'yearly' ? (
          <View style={styles.timeline}>
            <AppText
              variant="caption"
              color="inkMuted"
            >{`Today: everything opens. You pay ₹0`}</AppText>
            <AppText
              variant="caption"
              color="inkMuted"
            >{`Day 5: we remind you, 2 days before it ends`}</AppText>
            <AppText
              variant="caption"
              color="inkMuted"
            >{`${shortDate(trialEnds)}: ₹1,499 for the year. Cancel before and pay nothing`}</AppText>
          </View>
        ) : null}

        <View style={styles.free}>
          <AppText variant="eyebrow" color="inkQuiet">
            FREE, ALWAYS
          </AppText>
          {FREE_FOREVER.map((f) => (
            <View key={f} style={styles.freeRow}>
              <Icon name="check" size={16} color="success" strokeWidth={2.2} />
              <AppText variant="bodySmall" color="inkSoft">
                {f}
              </AppText>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label={plan === 'yearly' ? 'Start my 7 free days' : 'Get Libo+ monthly'}
          onPress={start}
        />
        <AppText variant="caption" color="inkQuiet" align="center">
          {`${plan === 'yearly' ? 'Nothing to pay today. ' : ''}Billed through ${Platform.OS === 'ios' ? 'the App Store' : 'Google Play'}. Cancel anytime.`}
        </AppText>
      </View>
    </Screen>
  );
}

function PlanCard({
  selected,
  onPress,
  title,
  price,
  side,
  tag,
}: {
  selected: boolean;
  onPress: () => void;
  title: string;
  price: string;
  side: string;
  tag?: string;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={[styles.plan, selected && styles.planOn]}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
      <View style={styles.flex}>
        <AppText variant="label">{title}</AppText>
        <AppText variant="caption" color="inkQuiet">
          {price}
        </AppText>
      </View>
      <View style={styles.side}>
        {tag ? (
          <View style={styles.tag}>
            <AppText variant="eyebrow" color="white" style={styles.tagText}>
              {tag}
            </AppText>
          </View>
        ) : null}
        <AppText variant="label">{side}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAGE_PADDING - 4,
    height: 56,
  },
  content: { paddingHorizontal: PAGE_PADDING, paddingBottom: 24, gap: 14 },
  head: { gap: 6, marginBottom: 6 },
  benefits: { gap: 14, marginBottom: 10 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.divider,
  },
  planOn: { borderColor: colors.black },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.black },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.black },
  side: { alignItems: 'flex-end', gap: 4 },
  tag: { backgroundColor: colors.black, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontSize: 9 },
  timeline: { gap: 4, paddingHorizontal: 4 },
  free: {
    marginTop: 8,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    gap: 8,
  },
  freeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 8 },
});

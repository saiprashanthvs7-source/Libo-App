import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText, Button, CountUp, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { routes } from '../flow';
import { labelOf } from '../model/options';
import { selectAnswers, useOnboardingStore } from '../store';

/** When each part of the profile arrives, in ms. The score counts up first, as if worked out. */
const T = {
  card: 250,
  count: 650,
  facts: 650 + 1400,
  topics: 650 + 1900,
  note: 650 + 2600,
  cta: 650 + 3000,
};

/**
 * "Here's what Libo knows": a dark card summarising the answers, then write-first or skip.
 * Nothing is printed at once. The heaviness score counts up while the gauge fills bar by
 * bar, then the facts, topics, note and buttons follow in soft beats.
 */
export function ProfileScreen() {
  const a = useOnboardingStore(useShallow(selectAnswers));
  const topics = a.topics.includes('everything')
    ? ['Everything, lol']
    : a.topics.map(labelOf.topic);
  const [level, setLevel] = useState(0);
  const tick = useSoundEffect('tick', 0.35);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.head}>
          <AppText variant="eyebrow" color="inkQuiet">
            YOUR WALL IS READY
          </AppText>
          <AppText variant="title" accessibilityRole="header">
            {`Made for you, ${a.name || 'friend'}.`}
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(550).delay(T.card)} style={styles.card}>
          <AppText variant="eyebrow" color="inkQuiet">
            HOW HEAVY IT FEELS LATELY
          </AppText>
          <View style={styles.scoreRow}>
            <CountUp
              to={a.heaviness}
              delay={T.count}
              duration={1300}
              variant="hero"
              color="cream"
              style={styles.score}
              onStep={(n) => {
                setLevel(n);
                tick();
                haptics.soft();
              }}
              onDone={() => haptics.pop()}
            />
            <AppText variant="heading" color="inkQuiet">
              /10
            </AppText>
          </View>
          <View style={styles.gauge} accessibilityLabel={`${a.heaviness} out of 10`}>
            {Array.from({ length: 10 }, (_, i) => (
              <View key={i} style={[styles.bar, i < level && styles.barOn]} />
            ))}
          </View>

          <Animated.View entering={FadeIn.duration(500).delay(T.facts)} style={styles.facts}>
            <View style={styles.divider} />
            <AppText variant="caption" color="inkQuiet">
              what you told Libo
            </AppText>
            <Fact label="Your mind gets loudest" value={labelOf.loudest(a.loudest)} />
          </Animated.View>
          <Animated.View entering={FadeIn.duration(500).delay(T.facts + 250)}>
            <Fact label="When it’s heavy, you" value={labelOf.coping(a.coping)} />
          </Animated.View>

          <Animated.View entering={FadeIn.duration(400).delay(T.topics)}>
            <AppText variant="eyebrow" color="inkQuiet" style={styles.spaceLabel}>
              TAKING UP SPACE
            </AppText>
          </Animated.View>
          <View style={styles.tags}>
            {topics.map((t, i) => (
              <Animated.View
                key={t}
                entering={FadeInDown.duration(380).delay(T.topics + 150 + i * 110)}
                style={styles.tag}
              >
                <AppText variant="caption" color="cream">
                  {t}
                </AppText>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(T.note)} style={styles.note}>
          <AppText variant="label">Your first note takes one line</AppText>
          <AppText variant="bodySmall" color="inkMuted">
            Write it now and see what Libo does with it. Your prompts and stories already follow
            these answers, and you can change them anytime.
          </AppText>
        </Animated.View>
      </ScrollView>
      <Animated.View entering={FadeIn.duration(450).delay(T.cta)} style={styles.footer}>
        <Button label="Write my first note" onPress={() => router.push(routes.firstNote)} />
        <Button
          variant="ghost"
          label="Skip, I’ll write later"
          onPress={() => router.push(routes.signUp)}
        />
      </Animated.View>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="bodySmall" color="inkQuiet">
        {label}
      </AppText>
      <AppText variant="label" color="white">
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: PAGE_PADDING, paddingTop: 24, paddingBottom: 16, gap: 20 },
  head: { gap: 8 },
  card: { backgroundColor: colors.black, borderRadius: 28, padding: 20, gap: 10 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  score: { fontSize: 56, lineHeight: 60 },
  gauge: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 8, borderRadius: 2, backgroundColor: colors.blackLine },
  barOn: { backgroundColor: colors.cream },
  facts: { gap: 10 },
  divider: { height: 1, backgroundColor: colors.blackLine, marginVertical: 6 },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  spaceLabel: { marginTop: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.blackLine,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  note: { gap: 6 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 8, gap: 4 },
});

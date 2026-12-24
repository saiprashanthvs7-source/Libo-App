import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';

import { OptionCard } from '../components/OptionCard';
import { QuestionLayout } from '../components/QuestionLayout';
import { useOnboardingStep } from '../flow';
import { DAILY_MINUTES, TOPICS } from '../model/options';
import { useOnboardingStore } from '../store';

export function TopicsScreen() {
  const { next, back, progress } = useOnboardingStep('topics');
  const topics = useOnboardingStore((s) => s.topics);
  const toggle = useOnboardingStore((s) => s.toggleTopic);
  return (
    <QuestionLayout
      onBack={back}
      progress={progress}
      title="What’s taking up space in your head?"
      subtitle="Your stories and prompts will be about these. Pick all that fit."
      canContinue={topics.length > 0}
      onContinue={next}
      scroll
    >
      <View style={styles.chips}>
        {TOPICS.map((t) => {
          const on = topics.includes(t.id);
          return (
            <Pressable
              key={t.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => {
                haptics.select();
                toggle(t.id);
              }}
              style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}
            >
              {on && <Icon name="check" size={16} color="white" strokeWidth={2} />}
              <AppText variant="label" color={on ? 'white' : 'inkSoft'}>
                {t.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </QuestionLayout>
  );
}

export function DailyTimeScreen() {
  const { next, back, progress } = useOnboardingStep('daily-time');
  const minutes = useOnboardingStore((s) => s.dailyMinutes);
  const setMinutes = useOnboardingStore((s) => s.setDailyMinutes);
  return (
    <QuestionLayout
      onBack={back}
      progress={progress}
      title="How much time can you give yourself each day?"
      subtitle="Your Me time and reminders will fit into this."
      canContinue={minutes != null}
      onContinue={next}
    >
      <View style={styles.list} accessibilityRole="radiogroup">
        {DAILY_MINUTES.map((m) => (
          <OptionCard
            key={m}
            label={`${m} minutes`}
            hint={m === 2 ? 'one honest line' : m === 5 ? 'a short note' : 'a proper check-in'}
            icon="clock"
            selected={minutes === m}
            onPress={() => setMinutes(m)}
          />
        ))}
      </View>
    </QuestionLayout>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 46,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.black, borderColor: colors.black },
  pressed: { transform: [{ scale: 0.97 }] },
  list: { gap: 10 },
});

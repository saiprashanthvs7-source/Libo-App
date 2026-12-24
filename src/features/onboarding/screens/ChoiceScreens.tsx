import { StyleSheet, View } from 'react-native';

import { useState } from 'react';

import { HeavinessSlider } from '../components/HeavinessSlider';
import { OptionCard } from '../components/OptionCard';
import { QuestionLayout } from '../components/QuestionLayout';
import { useOnboardingStep } from '../flow';
import { COPING, LOUDEST, REASONS } from '../model/options';
import { useOnboardingStore } from '../store';

export function ReasonScreen() {
  const { next, back, progress } = useOnboardingStep('reason');
  const name = useOnboardingStore((s) => s.name);
  const reason = useOnboardingStore((s) => s.reason);
  const setReason = useOnboardingStore((s) => s.setReason);
  return (
    <QuestionLayout
      onBack={back}
      progress={progress}
      title={`What brings you to Libo, ${name || 'friend'}?`}
      subtitle="Pick the one that feels most true. I’ll build your wall around it."
      canContinue={reason != null}
      onContinue={next}
      scroll
    >
      <View style={styles.list} accessibilityRole="radiogroup">
        {REASONS.map((o) => (
          <OptionCard
            key={o.id}
            label={o.label}
            icon={o.icon}
            selected={reason === o.id}
            onPress={() => setReason(o.id)}
          />
        ))}
      </View>
    </QuestionLayout>
  );
}

export function HeavinessScreen() {
  const { next, back, progress } = useOnboardingStep('heaviness');
  const heaviness = useOnboardingStore((s) => s.heaviness);
  const setHeaviness = useOnboardingStore((s) => s.setHeaviness);
  const [touched, setTouched] = useState(false);
  return (
    <QuestionLayout
      onBack={back}
      progress={progress}
      title="How heavy has your head felt lately?"
      subtitle="No wrong answer. This sets how gentle your first prompts are."
      canContinue={touched}
      onContinue={next}
    >
      <HeavinessSlider
        value={heaviness}
        onChange={setHeaviness}
        onTouched={() => setTouched(true)}
      />
    </QuestionLayout>
  );
}

export function LoudestScreen() {
  const { next, back, progress } = useOnboardingStep('loudest');
  const loudest = useOnboardingStore((s) => s.loudest);
  const setLoudest = useOnboardingStore((s) => s.setLoudest);
  return (
    <QuestionLayout
      onBack={back}
      progress={progress}
      title="When does your mind get loudest?"
      subtitle="I’ll knock at that time, not at random."
      canContinue={loudest != null}
      onContinue={next}
      scroll
    >
      <View style={styles.list} accessibilityRole="radiogroup">
        {LOUDEST.map((o) => (
          <OptionCard
            key={o.id}
            label={o.label}
            hint={o.hint}
            icon={o.icon}
            selected={loudest === o.id}
            onPress={() => setLoudest(o.id)}
          />
        ))}
      </View>
    </QuestionLayout>
  );
}

export function CopingScreen() {
  const { next, back, progress } = useOnboardingStep('coping');
  const coping = useOnboardingStore((s) => s.coping);
  const setCoping = useOnboardingStore((s) => s.setCoping);
  return (
    <QuestionLayout
      onBack={back}
      progress={progress}
      title="When something feels heavy, you usually…"
      subtitle="So my replies fit the way you deal with things."
      canContinue={coping != null}
      onContinue={next}
    >
      <View style={styles.list} accessibilityRole="radiogroup">
        {COPING.map((o) => (
          <OptionCard
            key={o.id}
            label={o.label}
            hint={o.hint}
            icon={o.icon}
            selected={coping === o.id}
            onPress={() => setCoping(o.id)}
          />
        ))}
      </View>
    </QuestionLayout>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
});

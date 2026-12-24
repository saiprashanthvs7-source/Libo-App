import { StyleSheet, View } from 'react-native';

import { CatLottie } from '@/components/ui';
import { colors, PAGE_PADDING } from '@/theme';

import { StoryLayout } from '../components/StoryLayout';
import { useOnboardingStep } from '../flow';
import { useOnboardingStore } from '../store';

export function QuoteHeavyScreen() {
  const { next, back } = useOnboardingStep('quote-heavy');
  const heaviness = useOnboardingStore((s) => s.heaviness);
  return (
    <StoryLayout
      onBack={back}
      artPosition="top"
      art={
        <CatLottie
          name="hanging"
          width={300}
          delay={200}
          repeatEvery={[4500, 6500]}
          style={styles.hanging}
        />
      }
      quote={{
        text: 'We are more often frightened than hurt; and we suffer more from imagination than from reality.',
        source: '— Seneca · Letters to Lucilius, Letter 13 (Gummere translation, 1917)',
      }}
      title={
        heaviness >= 6
          ? 'Heavy weeks happen. Your wall will start gentle.'
          : 'Lighter weeks count too. Your wall will help keep them light.'
      }
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

export function QuoteWordsScreen() {
  const { next, back } = useOnboardingStep('quote-words');
  const coping = useOnboardingStore((s) => s.coping);
  const keepsIn = coping === 'keep';
  return (
    <StoryLayout
      onBack={back}
      art={
        <>
          <CatLottie name="peekSmall" width={170} delay={200} repeatEvery={[4500, 6500]} />
          <CatLottie name="bar" width={260} delay={500} />
        </>
      }
      quote={{
        text: 'Putting feelings into words can calm the brain’s alarm. In brain scans, naming an emotion quieted the amygdala.',
        source:
          '— Matthew Lieberman, psychologist · UCLA study “Putting Feelings Into Words”, 2007 (paraphrased)',
        paraphrased: true,
      }}
      title={
        keepsIn
          ? 'Keeping it in is really common. Your wall is a safe place to let it out.'
          : 'Talking helps. Your wall is there for the days you can’t talk.'
      }
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

export function QuoteWithinScreen() {
  const { next, back } = useOnboardingStep('quote-within');
  const minutes = useOnboardingStore((s) => s.dailyMinutes) ?? 5;
  return (
    <StoryLayout
      onBack={back}
      art={
        <View style={styles.poleWrap}>
          <View style={styles.pole} />
          <CatLottie
            name="sidePeek"
            width={210}
            delay={200}
            repeatEvery={[4500, 6500]}
            style={styles.sidePeek}
          />
        </View>
      }
      quote={{
        text: 'Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.',
        source: '— Marcus Aurelius · Meditations, Book VII (George Long translation, 1862)',
      }}
      title={`${['', '', 'Two', '', '', 'Five', '', '', '', '', 'Ten'][minutes] ?? minutes} minutes a day is plenty.`}
      ctaLabel="Build my wall"
      ctaShimmer
      onContinue={next}
    />
  );
}

const styles = StyleSheet.create({
  // Libo hangs from the top edge on the right, clear of the back button.
  hanging: { marginRight: -36 },
  // Libo clings to a grey pillar on the left, so the side-peek reads as holding on.
  poleWrap: { alignSelf: 'stretch', flex: 1, justifyContent: 'center' },
  pole: {
    position: 'absolute',
    left: -PAGE_PADDING,
    top: -60,
    bottom: -24,
    width: 54,
    borderTopRightRadius: 6,
    // the pillar ends in a soft rounded cap instead of a hard cut
    borderBottomRightRadius: 27,
    backgroundColor: colors.surface,
  },
  sidePeek: { marginLeft: 6 },
});

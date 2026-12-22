import { CatLottie } from '@/components/ui';

import { StoryLayout } from '../components/StoryLayout';
import { useOnboardingStep } from '../flow';
import { useOnboardingStore } from '../store';

export function QuoteHeavyScreen() {
  const { next, back } = useOnboardingStep('quote-heavy');
  const heaviness = useOnboardingStore((s) => s.heaviness);
  return (
    <StoryLayout
      onBack={back}
      art={<CatLottie name="hanging" width={320} delay={200} />}
      quote={{
        text: 'We are more often frightened than hurt; and we suffer more from imagination than from reality.',
        source: '— Seneca · Letters to Lucilius, Letter 13 (Gummere translation, 1917)',
      }}
      title={
        heaviness >= 6
          ? 'Heavy weeks happen. You’re in the right place.'
          : 'Lighter weeks count too. Let’s keep it that way.'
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
          <CatLottie name="peekSmall" width={170} delay={200} />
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
          ? 'Keeping it in is really common. That’s what your wall is for.'
          : 'Talking helps. Writing helps the quiet days too.'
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
      art={<CatLottie name="sidePeek" width={220} delay={200} />}
      quote={{
        text: 'Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.',
        source: '— Marcus Aurelius · Meditations, Book VII (George Long translation, 1862)',
      }}
      title={`${['', '', 'Two', '', '', 'Five', '', '', '', '', 'Ten'][minutes] ?? minutes} minutes a day is plenty.`}
      ctaLabel="Build my journal wall"
      onContinue={next}
    />
  );
}

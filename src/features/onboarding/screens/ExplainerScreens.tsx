import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { images } from '@/constants/assets';
import { haptics } from '@/lib/haptics';
import { useAmbientLoop } from '@/lib/sound';
import { colors } from '@/theme';

import { StoryLayout } from '../components/StoryLayout';
import { useOnboardingStep } from '../flow';

export function WallScreen() {
  const { next, back } = useOnboardingStep('wall');
  return (
    <StoryLayout
      onBack={back}
      art={
        <Image
          source={images.onboarding.explainerWallNotes}
          style={styles.art}
          contentFit="contain"
        />
      }
      title="Write it. Hang it on my wall."
      body="No one sees it but you. I guard it. You feel lighter, and things get clearer."
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

/** Me time explainer: soft music and a running timer start on arrival; the user can mute. */
export function MeTimeScreen() {
  const { next, back } = useOnboardingStep('meet-me-time');
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useAmbientLoop('meTimeAmbient', { muted });

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <StoryLayout
      onBack={back}
      art={
        <View style={styles.meTime}>
          <Image
            source={images.onboarding.explainerMeTimeCat}
            style={styles.art}
            contentFit="contain"
          />
          <View style={styles.timerRow}>
            <AppText variant="heading" accessibilityLabel={`Timer ${seconds} seconds`}>
              {`${mm}:${ss}`}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={muted ? 'Turn sound on' : 'Mute sound'}
              hitSlop={10}
              onPress={() => {
                haptics.select();
                setMuted((m) => !m);
              }}
              style={styles.mute}
            >
              <Icon name={muted ? 'soundOff' : 'soundOn'} size={20} />
            </Pressable>
          </View>
        </View>
      }
      title="No tricks. Just you"
      body="Set a few minutes with yourself. Each time, you understand yourself a little more."
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

export function LetGoScreen() {
  const { next, back } = useOnboardingStep('let-go');
  return (
    <StoryLayout
      onBack={back}
      art={
        <Image
          source={images.onboarding.explainerTornPapers}
          style={styles.art}
          contentFit="contain"
        />
      }
      title="Tear it off. Or keep it close."
      body="Holding it all in makes it heavier. Write it, tear it, and let the frustration break off."
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

const styles = StyleSheet.create({
  art: { width: '100%', height: '100%', maxHeight: 340 },
  meTime: { width: '100%', flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mute: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.backButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import { Image } from 'expo-image';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Icon } from '@/components/ui';
import { images } from '@/constants/assets';
import { haptics } from '@/lib/haptics';
import { StoryCard } from '@/features/stories/components/StoryCard';
import { STORIES, STORY_BY_ID } from '@/features/stories/model/catalog';
import { useAmbientLoop } from '@/lib/sound';
import { colors } from '@/theme';

import { StoryLayout } from '../components/StoryLayout';
import { MeTimeCat } from '../components/AnimatedCats';
import { useOnboardingStep } from '../flow';

export function WallScreen() {
  const { next, back } = useOnboardingStep('wall');
  return (
    <StoryLayout
      onBack={back}
      art={
        <Image
          source={images.onboarding.explainerWriting}
          style={styles.art}
          contentFit="contain"
          autoplay
          accessibilityLabel="A hand writing in a notebook next to a cup of tea"
        />
      }
      title="Write it down. Feel it get lighter."
      body="Each note hangs on your wall, where only you can see it. Even one line can make a busy head feel quieter."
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
          <MeTimeCat width={190} />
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
      body="Press start and just be. A few minutes later you’re calmer, and you know yourself a little better."
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

/** Pre-picked so the fan of cards looks the same on every phone. */
const PREVIEW_IDS = ['loud-at-night', 'work-follows-home', 'kind-to-yourself'];

/**
 * Stories explainer (replaces the old tear-it-off screen). Three story cards fan
 * out one after another and then float gently, priming the benefit: short reads
 * that explain what she is feeling and give one thing to try tonight.
 */
export function StoriesIntroScreen() {
  const { next, back } = useOnboardingStep('meet-stories');
  const previews = PREVIEW_IDS.map((id) => STORY_BY_ID[id]).filter((s) => s != null);
  const cards = (previews.length === 3 ? previews : STORIES.slice(0, 3)).slice(0, 3);
  return (
    <StoryLayout
      onBack={back}
      art={
        <View style={styles.fan}>
          {cards.map((story, i) => (
            <FanCard key={story.id} index={i}>
              <StoryCard story={story} />
            </FanCard>
          ))}
        </View>
      }
      title="Two-minute stories that explain what you feel."
      body="Two-minute reads from psychologists and old philosophers, picked for what you’re going through. Each ends with one small thing to try tonight."
      ctaLabel="Next"
      onContinue={next}
    />
  );
}

const FAN = [
  { rotate: -9, x: -70, y: 14 },
  { rotate: 8, x: 70, y: 14 },
  { rotate: 0, x: 0, y: -6 },
];

function FanCard({ index, children }: { index: number; children: ReactNode }) {
  const p = useSharedValue(0);
  const float = useSharedValue(0);
  const f = FAN[index] ?? FAN[2]!;
  useEffect(() => {
    p.value = withDelay(
      150 + index * 220,
      withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) }),
    );
    float.value = withDelay(
      1200 + index * 400,
      withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [p, float, index]);
  const style = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [
      { translateX: f.x * p.value },
      { translateY: f.y + (1 - p.value) * 40 - float.value * 6 },
      { rotate: `${f.rotate * p.value}deg` },
    ],
  }));
  return <Animated.View style={[styles.fanCard, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  fan: { width: '100%', flex: 1, alignItems: 'center', justifyContent: 'center' },
  fanCard: { position: 'absolute' },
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

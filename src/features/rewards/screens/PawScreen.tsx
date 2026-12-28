import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import {
  AppText,
  Button,
  Confetti,
  Icon,
  IconButton,
  HighlightText,
  ProgressBar,
  Screen,
  Typewriter,
} from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { goToPawAction, PAW_RETURN, pawHref, type PawOrigin } from '../actions';
import { PawHero, type PawHeroHandle } from '../components/PawHero';
import { PawImage } from '../components/PawImage';
import { ProgressRing } from '../components/ProgressRing';
import { PAW_BY_ID, PAWS, type PawId } from '../model/paws';
import { useOwnedPaws, useProgressSnapshot } from '../progress';
import { useRewardsStore } from '../store';

const TITLE_DELAY = 500;
const TITLE_SWEEP = 900;

/**
 * One template for every paw, in two states.
 *
 * Unlocked (Figma "Libo flow F", paw screen): words on top (eyebrow, the paw's name
 * popping in letter by letter, the identity line typing itself), the paw rising from
 * the bottom edge behind the gift card, cropped by it. Landing plays the unlock sound,
 * the high-five haptic and confetti, and a beat later the paw joins her collection by
 * itself (she has already seen it, so no second tap): it hops and the CTA swaps for
 * the way back to wherever she started (wall, stories, journal, home).
 *
 * Locked: the same words on top, the paw greyed inside a progress ring, the gap and the
 * one step that closes it.
 */
export function PawScreen() {
  const { id, celebrate, from } = useLocalSearchParams<{
    id: PawId;
    celebrate?: string;
    from?: PawOrigin;
  }>();
  const paw = PAW_BY_ID[id];
  const origin: PawOrigin = from && from in PAW_RETURN ? from : 'home';
  const { width, height } = useWindowDimensions();
  const snapshot = useProgressSnapshot();
  const owned = useOwnedPaws();
  const pending = useRewardsStore((s) => s.pending);
  const collect = useRewardsStore((s) => s.collect);
  const playUnlock = useSoundEffect('pawUnlock', 0.8);
  const playChime = useSoundEffect('successChime', 0.6);
  const playPop = useSoundEffect('heartPop', 0.35);
  const hero = useRef<PawHeroHandle>(null);
  const [burst, setBurst] = useState(0);
  const [landed, setLanded] = useState(false);
  const [collected, setCollected] = useState(false);
  const [nextPending, setNextPending] = useState<PawId | null>(null);

  const isOwned = paw ? owned.includes(paw.id) : false;
  const isPending = paw ? pending.includes(paw.id) : false;
  const unlocked = isOwned || isPending || collected;
  const fresh = isPending || collected;

  const collectedRef = useRef(false);
  /** Puts the paw in her collection. Runs by itself once the paw lands (no extra tap). */
  const doCollect = useCallback(() => {
    if (!paw || collectedRef.current) return;
    collectedRef.current = true;
    collect(paw.id);
    hero.current?.hop();
    setCollected(true);
    setNextPending(useRewardsStore.getState().pending[0] ?? null);
  }, [paw, collect]);

  const onLanded = useCallback(() => {
    setLanded(true);
    if (!isPending) return;
    playUnlock();
    haptics.celebrate();
    setBurst((b) => b + 1);
    // she has already seen it land, so it goes straight into the collection
    setTimeout(() => {
      playPop();
      haptics.select();
      doCollect();
    }, 900);
  }, [isPending, playUnlock, playPop, doCollect]);

  if (!paw) return null;

  const [have, need] = paw.progress(snapshot);
  const count = owned.length + (isPending && !isOwned ? 1 : 0);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const back = PAW_RETURN[origin];

  const onCollect = () => {
    playChime();
    haptics.success();
    setBurst((b) => b + 1);
    doCollect();
  };

  const onContinue = () => {
    if (nextPending) router.replace(pawHref(nextPending, origin));
    else router.dismissTo(back.href as Href);
  };

  const title = unlocked && fresh && !paw.name.endsWith('!') ? `${paw.name}!` : paw.name;
  const titleDone = TITLE_DELAY + TITLE_SWEEP;
  const heroW = Math.min(300, width * 0.72, height * 0.36);
  const ring = Math.min(250, width * 0.6);
  const progressText =
    paw.id === 'thumbs-up'
      ? `${Math.floor(have / 60)}:${String(have % 60).padStart(2, '0')}/5:00`
      : `${have}/${need}`;

  return (
    <Screen background="surface">
      <View style={styles.top}>
        <IconButton name="close" label="Close" onPress={close} tone="light" />
      </View>

      <View style={styles.words}>
        <Animated.View entering={FadeIn.duration(400).delay(200)}>
          <AppText variant="eyebrow" color="inkQuiet" align="center">
            {fresh ? 'NEW PAW' : unlocked ? 'YOUR PAW' : 'NOT YET'}
          </AppText>
        </Animated.View>
        {unlocked ? (
          <Animated.View entering={FadeInDown.duration(400).delay(300)}>
            <HighlightText text={title} delay={TITLE_DELAY} duration={TITLE_SWEEP} />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInDown.duration(450).delay(300)}>
            <HighlightText
              text={paw.name}
              delay={TITLE_DELAY}
              duration={TITLE_SWEEP}
              from={colors.line}
              to={colors.surface}
            />
          </Animated.View>
        )}
        <View style={styles.identity}>
          {unlocked ? (
            <Typewriter
              text={paw.identity}
              variant="body"
              color="inkMuted"
              align="center"
              delay={titleDone}
              speed={30}
              sound={false}
            />
          ) : (
            <Animated.View entering={FadeIn.duration(450).delay(600)}>
              <AppText variant="body" color="inkMuted" align="center">
                {paw.lockedLine(snapshot)}
              </AppText>
            </Animated.View>
          )}
        </View>
        <Animated.View entering={FadeIn.duration(400).delay(unlocked ? titleDone + 600 : 800)}>
          <View style={styles.forPill}>
            <AppText variant="caption" color="inkMuted">
              {`${unlocked ? 'for' : 'unlocks with'} · ${paw.rule}`}
            </AppText>
          </View>
        </Animated.View>
      </View>

      {unlocked ? (
        <View style={styles.heroZone}>
          <View
            style={[styles.glow, { width: heroW * 1.9, height: heroW * 1.9 }]}
            pointerEvents="none"
          >
            <Svg width="100%" height="100%">
              <Defs>
                <RadialGradient id="pawGlow" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={colors.white} stopOpacity={0.95} />
                  <Stop offset="0.55" stopColor={colors.white} stopOpacity={0.45} />
                  <Stop offset="1" stopColor={colors.white} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx="50%" cy="50%" r="50%" fill="url(#pawGlow)" />
            </Svg>
          </View>
          <PawHero
            ref={hero}
            paw={paw}
            width={heroW}
            delay={celebrate ? 250 : 120}
            onLanded={onLanded}
          />
        </View>
      ) : (
        <View style={styles.lockedZone}>
          <View
            style={{ width: ring, height: ring, alignItems: 'center', justifyContent: 'center' }}
          >
            <ProgressRing size={ring} value={have / need} />
            <PawImage paw={paw} width={ring * 0.56} locked />
            <View style={styles.lock}>
              <Icon name="lock" size={20} color="white" />
            </View>
          </View>
        </View>
      )}

      <Animated.View
        entering={FadeInUp.duration(500).delay(unlocked ? 900 : 500)}
        style={[styles.card, unlocked && styles.cardOverPaw]}
      >
        <View style={styles.giftRow}>
          <View style={styles.giftIcon}>
            <Icon name={paw.giftIcon} size={18} />
          </View>
          <View style={styles.giftText}>
            <AppText variant="label">{`+ ${paw.gift}`}</AppText>
            <AppText variant="caption" color="inkQuiet">
              {collected
                ? 'Added to your collection'
                : unlocked
                  ? 'Yours with this paw'
                  : 'Comes with this paw'}
            </AppText>
          </View>
          {collected && (
            <Animated.View entering={FadeIn.duration(300)} style={styles.tick}>
              <Icon name="check" size={14} color="white" strokeWidth={2.4} />
            </Animated.View>
          )}
        </View>
        {unlocked ? (
          <View style={styles.dotsRow}>
            <View style={styles.bar}>
              {/* the bar fills to include this paw once it has landed */}
              <ProgressBar value={(landed || !fresh ? count : count - 1) / PAWS.length} />
            </View>
            <AppText variant="caption" color="inkQuiet">{`${count}/${PAWS.length}`}</AppText>
          </View>
        ) : need > 1 ? (
          <View style={styles.dotsRow}>
            <View style={styles.bar}>
              <ProgressBar value={have / need} />
            </View>
            <AppText variant="caption" color="inkQuiet">
              {progressText}
            </AppText>
          </View>
        ) : null}

        {collected ? (
          <Animated.View entering={FadeIn.duration(350)} style={styles.ctas}>
            <Button
              label={nextPending ? `Next paw: ${PAW_BY_ID[nextPending]?.name ?? ''}` : back.label}
              onPress={onContinue}
            />
            {!nextPending && origin !== 'paws' && (
              <Button
                label="See all my paws"
                variant="ghost"
                onPress={() => router.replace('/paws')}
              />
            )}
          </Animated.View>
        ) : isPending ? (
          <Button label="Collect paw" onPress={onCollect} disabled={!landed} shimmer={landed} />
        ) : unlocked ? (
          <Button label="Back to my paws" variant="secondary" onPress={close} />
        ) : (
          <Button
            label={paw.actionLabel}
            disabled={paw.available === false}
            onPress={() => goToPawAction(paw.action)}
          />
        )}
      </Animated.View>

      {burst > 0 && (
        <Confetti key={burst} width={width} height={height} origin={{ x: 0.5, y: 0.55 }} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: PAGE_PADDING, height: 52, justifyContent: 'center' },
  words: { alignItems: 'center', paddingHorizontal: PAGE_PADDING, gap: 8, paddingTop: 4 },
  identity: { maxWidth: 320, minHeight: 22 },
  forPill: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  heroZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: -72,
  },
  glow: { position: 'absolute', bottom: -40 },
  lockedZone: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lock: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    gap: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
  },
  cardOverPaw: {
    shadowColor: colors.black,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -4 },
    elevation: 6,
  },
  giftRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  giftIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftText: { flex: 1, gap: 1 },
  tick: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dots: { flex: 1, flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.lineSoft },
  dotOn: { backgroundColor: colors.black },
  dotFresh: { transform: [{ scale: 1.3 }] },
  bar: { flex: 1 },
  ctas: { gap: 2 },
});

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { AppText, Button, Confetti, Icon, IconButton, ProgressBar, Screen } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING, radius } from '@/theme';

import { goToPawAction } from '../actions';
import { PawImage } from '../components/PawImage';
import { ProgressRing } from '../components/ProgressRing';
import { Rays } from '../components/Rays';
import { PAW_BY_ID, PAWS, type PawId } from '../model/paws';
import { useOwnedPaws, useProgressSnapshot } from '../progress';
import { useRewardsStore } from '../store';

/**
 * One template for every paw, in two states (Figma "Paw unlock · v2" and "Paw locked").
 * Unlocked: hero paw on a cream glow, identity line, gift, progress to 12, "Collect paw".
 * Locked: the same card in grey behind a progress ring, naming the gap and the one step.
 */
export function PawScreen() {
  const { id, celebrate } = useLocalSearchParams<{ id: PawId; celebrate?: string }>();
  const paw = PAW_BY_ID[id];
  const { width, height } = useWindowDimensions();
  const snapshot = useProgressSnapshot();
  const owned = useOwnedPaws();
  const pending = useRewardsStore((s) => s.pending);
  const collect = useRewardsStore((s) => s.collect);
  const playUnlock = useSoundEffect('pawUnlock', 0.8);
  const playChime = useSoundEffect('successChime', 0.6);
  const [burst, setBurst] = useState(0);
  const celebrated = useRef(false);

  const isOwned = paw ? owned.includes(paw.id) : false;
  const isPending = paw ? pending.includes(paw.id) : false;
  const unlocked = isOwned || isPending;

  useEffect(() => {
    if (!paw || !isPending || celebrated.current) return;
    celebrated.current = true;
    // Paw lands, then the burst: sound, a high-five haptic, confetti.
    const t = setTimeout(
      () => {
        playUnlock();
        haptics.celebrate();
        setBurst((b) => b + 1);
      },
      celebrate ? 350 : 150,
    );
    return () => clearTimeout(t);
  }, [paw, isPending, celebrate, playUnlock]);

  if (!paw) return null;

  const [have, need] = paw.progress(snapshot);
  const count = owned.length + (isPending && !isOwned ? 1 : 0);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  const onCollect = () => {
    collect(paw.id);
    playChime();
    haptics.success();
    setBurst((b) => b + 1);
    const next = useRewardsStore.getState().pending[0];
    setTimeout(() => {
      if (next) router.replace(`/paw/${next}?celebrate=1`);
      else close();
    }, 650);
  };

  const heroW = Math.min(230, width * 0.58);
  const ring = heroW + 70;
  const progressText =
    paw.id === 'thumbs-up'
      ? `${Math.floor(have / 60)}:${String(have % 60).padStart(2, '0')}/5:00`
      : `${have}/${need}`;

  return (
    <Screen background="surface">
      <View style={styles.top}>
        <IconButton name="close" label="Close" onPress={close} tone="light" />
      </View>

      <View style={styles.hero}>
        {unlocked ? (
          <>
            <Rays size={ring + 40} />
            <Animated.View entering={ZoomIn.springify().damping(11).delay(80)}>
              <PawImage paw={paw} width={heroW} />
            </Animated.View>
          </>
        ) : (
          <View
            style={{ width: ring, height: ring, alignItems: 'center', justifyContent: 'center' }}
          >
            <ProgressRing size={ring} value={have / need} />
            <PawImage paw={paw} width={heroW * 0.78} locked />
            <View style={styles.lock}>
              <Icon name="lock" size={20} color="white" />
            </View>
          </View>
        )}
      </View>

      <Animated.View entering={FadeInDown.duration(450).delay(250)} style={styles.words}>
        <AppText variant="hero" align="center" accessibilityRole="header">
          {paw.name}
        </AppText>
        <AppText variant="heading" align="center" color="inkSoft" style={styles.identity}>
          {unlocked ? paw.identity : paw.lockedLine(snapshot)}
        </AppText>
        <View style={styles.forPill}>
          <AppText variant="caption" color="inkMuted">
            {`${unlocked ? 'for' : 'unlocks with'} · ${paw.rule}`}
          </AppText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeIn.duration(450).delay(450)} style={styles.zone}>
        <View style={styles.giftRow}>
          <View style={styles.giftIcon}>
            <Icon name={paw.giftIcon} size={18} />
          </View>
          <View style={styles.giftText}>
            <AppText variant="label">{`+ ${paw.gift}`}</AppText>
            <AppText variant="caption" color="inkQuiet">
              {unlocked ? 'Yours with this paw' : 'Comes with this paw'}
            </AppText>
          </View>
        </View>
        {unlocked ? (
          <View style={styles.dotsRow}>
            <View style={styles.dots}>
              {PAWS.map((p, i) => (
                <View key={p.id} style={[styles.dot, i < count && styles.dotOn]} />
              ))}
            </View>
            <AppText variant="caption" color="inkQuiet">{`${count}/12`}</AppText>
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
        {isPending ? (
          <Button label="Collect paw" onPress={onCollect} />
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

      {burst > 0 && <Confetti key={burst} width={width} height={height} count={56} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: PAGE_PADDING, height: 52, justifyContent: 'center' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lock: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { alignItems: 'center', paddingHorizontal: PAGE_PADDING, gap: 6 },
  identity: { maxWidth: 320 },
  forPill: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  zone: {
    margin: 16,
    marginTop: 24,
    padding: 16,
    gap: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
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
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dots: { flex: 1, flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.lineSoft },
  dotOn: { backgroundColor: colors.black },
  bar: { flex: 1 },
});

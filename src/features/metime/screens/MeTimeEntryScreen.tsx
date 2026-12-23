import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppText, Button, Chip, IconButton, Screen, Sheet } from '@/components/ui';
import { useMeTimeAmbience } from '@/lib/sound';
import { PAGE_PADDING } from '@/theme';

import { useMeTimeAccess } from '../access';
import { ME_TIME_LENGTHS, type MeTimeLength } from '../model/sounds';
import { useMeTimeStore } from '../store';

const INTRO = [
  {
    eyebrow: 'ME TIME',
    title: 'This isn’t a Pomodoro.',
    body: 'No tasks. No focus. Nothing to finish.',
  },
  {
    eyebrow: 'ME TIME',
    title: 'Not a breathing exercise, either.',
    body: 'You don’t have to relax. Or do anything right.',
  },
  {
    eyebrow: 'ME TIME',
    title: 'Just a few minutes, with you.',
    body: 'Sit. Notice what comes up. Let it pass. You’ll know yourself a little better.',
  },
];

/**
 * The Me time door. First time: three lines that move on by themselves, with a
 * "Tap to continue" button to go faster, then "Ready when you are". After that it
 * opens straight to Ready. The chosen sound starts softly here, so the room already
 * feels calm before the session begins.
 */
export function MeTimeEntryScreen() {
  const introSeen = useMeTimeStore((s) => s.introSeen);
  const length = useMeTimeStore((s) => s.length);
  const { setIntroSeen, setLength } = useMeTimeStore.getState();
  const access = useMeTimeAccess();
  const [step, setStep] = useState(introSeen ? INTRO.length : 0);
  const [lengthSheet, setLengthSheet] = useState(false);
  const effectiveLength: MeTimeLength = access.lengthOpen(length) ? length : 5;
  const sound = useMeTimeStore((s) => s.sound);
  useMeTimeAmbience(sound === 'silence' ? null : sound, {
    playing: true,
    muted: false,
    volume: 0.25,
  });

  useEffect(() => {
    if (step >= INTRO.length) {
      if (!introSeen) setIntroSeen();
      return;
    }
    const t = setTimeout(() => setStep((s) => s + 1), 4500);
    return () => clearTimeout(t);
  }, [step, introSeen, setIntroSeen]);

  const intro = INTRO[step];

  return (
    <Screen background="black" statusBar="light">
      <View style={styles.top}>
        <View style={styles.dots}>
          {INTRO.map((_, i) => (
            <View key={i} style={[styles.dash, i <= step && styles.dashOn]} />
          ))}
          <View style={[styles.dash, step >= INTRO.length && styles.dashOn]} />
        </View>
        <IconButton
          name="close"
          label="Close Me time"
          onPress={() => router.back()}
          tone="clearLight"
        />
      </View>

      {intro ? (
        <Pressable
          style={styles.fill}
          onPress={() => setStep((s) => s + 1)}
          accessibilityRole="button"
          accessibilityLabel="Skip ahead"
        >
          <Animated.View
            key={step}
            entering={FadeIn.duration(700)}
            exiting={FadeOut.duration(300)}
            style={styles.center}
          >
            <AppText variant="eyebrow" color="inkQuiet" align="center">
              {intro.eyebrow}
            </AppText>
            <AppText variant="hero" color="white" align="center">
              {intro.title}
            </AppText>
            <AppText variant="body" color="line" align="center">
              {intro.body}
            </AppText>
          </Animated.View>
          <Animated.View entering={FadeIn.duration(500).delay(900)} style={styles.footer}>
            <Button
              label={step === INTRO.length - 1 ? 'Continue' : 'Tap to continue'}
              variant="light"
              onPress={() => setStep((s) => s + 1)}
            />
          </Animated.View>
        </Pressable>
      ) : (
        <>
          <Animated.View entering={FadeIn.duration(600)} style={styles.center}>
            <AppText variant="eyebrow" color="inkQuiet" align="center">
              READY WHEN YOU ARE
            </AppText>
            <AppText variant="hero" color="white" align="center">
              {'Put the phone down.\nLibo keeps time.'}
            </AppText>
            <AppText variant="body" color="line" align="center">
              No bars, no alerts. Just a soft sound when it’s done.
            </AppText>
          </Animated.View>
          <View style={styles.footer}>
            <Button
              label={`Begin · ${effectiveLength} minutes`}
              variant="light"
              onPress={() => router.replace(`/me-time/session?minutes=${effectiveLength}`)}
            />
            <Button
              label="Change length"
              variant="ghostLight"
              onPress={() => setLengthSheet(true)}
            />
          </View>
        </>
      )}

      <Sheet visible={lengthSheet} onClose={() => setLengthSheet(false)} tone="dark">
        <AppText variant="heading" color="white">
          How long?
        </AppText>
        <AppText variant="caption" color="inkQuiet" style={styles.sheetSub}>
          {access.plus ? 'Pick what fits tonight.' : '5 minutes is free. 3 and 10 come with Libo+.'}
        </AppText>
        <View style={styles.lengths}>
          {ME_TIME_LENGTHS.map((m) => (
            <Chip
              key={m}
              tone="dark"
              label={`${m} min${access.lengthOpen(m) ? '' : ' · Libo+'}`}
              selected={effectiveLength === m}
              onPress={() => {
                if (!access.lengthOpen(m)) {
                  setLengthSheet(false);
                  router.push('/plus?from=metime');
                  return;
                }
                setLength(m);
                setLengthSheet(false);
              }}
            />
          ))}
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: PAGE_PADDING,
    paddingRight: 12,
    height: 56,
  },
  dots: { flex: 1, flexDirection: 'row', gap: 6, justifyContent: 'center', paddingLeft: 40 },
  dash: { width: 22, height: 3, borderRadius: 2, backgroundColor: '#3A3A3C' },
  dashOn: { backgroundColor: '#FFFFFF' },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: PAGE_PADDING + 8, gap: 14 },
  footer: { paddingHorizontal: PAGE_PADDING, paddingBottom: 12, gap: 4 },
  sheetSub: { marginTop: 4, marginBottom: 16 },
  lengths: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
});

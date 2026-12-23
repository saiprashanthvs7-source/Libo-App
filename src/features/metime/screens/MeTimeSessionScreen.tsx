import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText, Button, Icon, IconButton, ProgressBar, Screen, Sheet } from '@/components/ui';
import { mmss } from '@/lib/date';
import { haptics } from '@/lib/haptics';
import { useMeTimeAmbience, useSoundEffect } from '@/lib/sound';
import { colors, PAGE_PADDING } from '@/theme';

import { CountdownRing } from '../components/CountdownRing';
import { SoundSheet } from '../components/SoundSheet';
import { PREVIEW_SECONDS, soundLabel, type MeTimeSound } from '../model/sounds';
import { LineCycler } from '../components/LineCycler';
import { useMeTimeStore } from '../store';

/**
 * The room: no tab bar, no top bar. Short psychology lines type themselves out,
 * rest a few seconds, and give way to the next; the ring counts down to a visible finish line. Leaving early is
 * handled kindly (S1–S4 in the Figma): <10 s saves nothing, otherwise one gentle
 * sheet. Closing the app mid-session saves the minutes and lets her resume today.
 */
export function MeTimeSessionScreen() {
  const params = useLocalSearchParams<{ minutes?: string; resume?: string }>();
  const store = useMeTimeStore.getState();
  const paused = useMeTimeStore((s) => s.paused);
  const sound = useMeTimeStore((s) => s.sound);
  const resuming = params.resume === '1' && paused;

  const total = resuming ? paused.targetSeconds : Number(params.minutes ?? 5) * 60;
  const startDone = resuming ? paused.doneSeconds : 0;

  const startedAt = useRef(new Date().toISOString());
  const runStart = useRef(0);
  const banked = useRef(startDone);
  const [elapsed, setElapsed] = useState(startDone);
  const [running, setRunning] = useState(true);
  const [muted, setMuted] = useState(sound === 'silence');
  const [soundSheet, setSoundSheet] = useState(false);
  const [leaveSheet, setLeaveSheet] = useState(false);
  const bell = useSoundEffect('softBell', 0.7);

  const remaining = Math.max(0, total - elapsed);
  const finished = elapsed >= total;
  const rang = useRef(false);

  // A locked sound can be previewed for 20 seconds, then Libo+ is offered.
  const [preview, setPreview] = useState<MeTimeSound['id'] | null>(null);
  const [previewAsk, setPreviewAsk] = useState<MeTimeSound['id'] | null>(null);
  useEffect(() => {
    if (!preview) return;
    const t = setTimeout(() => {
      setPreviewAsk(preview);
      setPreview(null);
    }, PREVIEW_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [preview]);
  const playing = preview ?? sound;

  useMeTimeAmbience(playing === 'silence' ? null : playing, {
    playing: running && !finished,
    muted: preview ? false : muted,
  });

  // Keep the screen on while the room is open.
  useEffect(() => {
    activateKeepAwakeAsync('metime').catch(() => {});
    if (resuming) store.setPaused(null);
    return () => {
      deactivateKeepAwake('metime').catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clock based on timestamps, so it stays right even if JS timers drift.
  useEffect(() => {
    if (!running || finished) return;
    runStart.current = Date.now();
    const id = setInterval(() => {
      const e = banked.current + Math.floor((Date.now() - runStart.current) / 1000);
      setElapsed(Math.min(e, total));
    }, 250);
    return () => {
      clearInterval(id);
      banked.current += Math.floor((Date.now() - runStart.current) / 1000);
    };
  }, [running, finished, total]);

  // Time's up: a soft bell, Libo wakes, tap ✓.
  useEffect(() => {
    if (finished && !rang.current) {
      rang.current = true;
      bell();
      haptics.success();
    }
  }, [finished, bell]);

  // If the app goes to the background, bank the minutes so far as a paused session.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (finished) return;
      if (state === 'background') {
        const done = Math.min(
          total,
          banked.current + Math.floor((Date.now() - runStart.current) / 1000),
        );
        useMeTimeStore.getState().setPaused({
          remaining: total - done,
          targetSeconds: total,
          doneSeconds: done,
          sound,
        });
      } else if (state === 'active') {
        useMeTimeStore.getState().setPaused(null);
      }
    });
    return () => sub.remove();
  }, [finished, total, sound]);

  const save = useCallback(
    (seconds: number, completed: boolean) => {
      const session = useMeTimeStore.getState().addSession({
        startedAt: startedAt.current,
        seconds,
        targetSeconds: total,
        sound,
        completed,
      });
      router.replace(`/me-time/summary?id=${session.id}`);
    },
    [total, sound],
  );

  const onStop = () => {
    haptics.select();
    if (elapsed < 10) {
      router.back();
      return;
    }
    setRunning(false);
    setLeaveSheet(true);
  };

  const halfway = elapsed >= total / 2;

  return (
    <Screen background="black" statusBar="light">
      <View style={styles.top}>
        <IconButton
          name="music"
          label="Change sound"
          onPress={() => setSoundSheet(true)}
          tone="dark"
        />
      </View>

      <View style={styles.words}>
        {finished ? (
          <Animated.View entering={FadeIn.duration(600)} style={styles.wordsInner}>
            <AppText variant="hero" color="white" align="center">
              That’s your {Math.round(total / 60)} minutes.
            </AppText>
            <AppText variant="bodySmall" color="inkQuiet" align="center">
              a soft bell rang · tap ✓ when you’re ready
            </AppText>
          </Animated.View>
        ) : (
          <LineCycler running={running} />
        )}
      </View>

      <View style={styles.bottom}>
        {finished ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Finish Me time"
            onPress={() => {
              haptics.tap();
              save(total, true);
            }}
            style={styles.check}
          >
            <Icon name="check" size={36} color="ink" strokeWidth={2.2} />
          </Pressable>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="End Me time"
              onPress={onStop}
              style={styles.stop}
            >
              <Icon name="stop" size={22} color="white" />
            </Pressable>
            <CountdownRing remaining={remaining} total={total} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={muted ? 'Sound on' : 'Sound off'}
              onPress={() => {
                haptics.select();
                setMuted((m) => !m);
              }}
              style={styles.stop}
            >
              <Icon name={muted ? 'soundOff' : 'soundOn'} size={20} color="white" />
            </Pressable>
          </>
        )}
      </View>

      <SoundSheet
        visible={soundSheet}
        value={sound}
        onClose={() => setSoundSheet(false)}
        onChange={(id) => {
          setPreview(null);
          useMeTimeStore.getState().setSound(id);
          setMuted(id === 'silence');
        }}
        previewing={preview}
        onPreview={(id) => {
          setSoundSheet(false);
          setPreview(id);
        }}
      />

      <Sheet visible={previewAsk != null} tone="dark" onClose={() => setPreviewAsk(null)}>
        <AppText variant="eyebrow" color="inkQuiet">
          PREVIEW ENDED
        </AppText>
        <AppText variant="heading" color="white">
          {`Liked ${soundLabel(previewAsk ?? 'silence')}?`}
        </AppText>
        <AppText variant="bodySmall" color="line" style={styles.askBody}>
          Every sound is yours with Libo+, or earn some with paws. Your own sound is back on.
        </AppText>
        <Button
          label="See Libo+"
          variant="light"
          onPress={() => {
            setPreviewAsk(null);
            router.push('/plus?from=sounds');
          }}
        />
        <Button label="Keep my sound" variant="ghostLight" onPress={() => setPreviewAsk(null)} />
      </Sheet>

      <Sheet
        visible={leaveSheet}
        tone="dark"
        onClose={() => {
          setLeaveSheet(false);
          setRunning(true);
        }}
      >
        <AppText variant="eyebrow" color="inkQuiet">
          {halfway ? 'ALMOST THERE' : `${mmss(elapsed)} WITH YOURSELF`}
        </AppText>
        <AppText variant="heading" color="white" style={styles.sheetTitle}>
          {halfway ? `Only ${mmss(remaining)} left.` : 'Leave Me time now?'}
        </AppText>
        <View style={styles.sheetBar}>
          <ProgressBar value={elapsed / total} track="blackLine" fill="cream" />
          <View style={styles.sheetBarLabels}>
            <AppText variant="caption" color="inkQuiet">{`${mmss(elapsed)} done`}</AppText>
            <AppText variant="caption" color="inkQuiet">{`${mmss(remaining)} left`}</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" color="line" style={styles.sheetText}>
          {halfway
            ? 'You’re most of the way through. Stay for the bell?'
            : `It’s okay to stop. These ${mmss(elapsed)} are saved either way.`}
        </AppText>
        <Button
          label="Keep going"
          variant="light"
          onPress={() => {
            setLeaveSheet(false);
            setRunning(true);
          }}
        />
        <Button
          label="End here"
          variant="ghostLight"
          onPress={() => {
            setLeaveSheet(false);
            save(elapsed, false);
          }}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  askBody: { marginTop: 6, marginBottom: 16 },
  top: { alignItems: 'center', paddingTop: 12, gap: 12 },
  words: { flex: 1, justifyContent: 'center', paddingHorizontal: PAGE_PADDING + 8 },
  wordsInner: { gap: 12 },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAGE_PADDING,
    paddingBottom: 32,
  },
  stop: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.blackSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    marginHorizontal: 'auto',
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { marginTop: 4 },
  sheetBar: { marginTop: 18, gap: 8 },
  sheetBarLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  sheetText: { marginTop: 14, marginBottom: 20 },
});

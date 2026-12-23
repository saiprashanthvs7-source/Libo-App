import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

import { ambience, sounds, type AmbienceName, type SoundName } from '@/constants/assets';

/*
 * expo-audio players are native objects configured by setting properties on them
 * (that is the documented API), so the React Compiler immutability rule does not
 * apply to them.
 */
/* eslint-disable react-hooks/immutability */

let modeSet = false;

/** Call once at startup: sound effects mix with the user's music and obey silent mode on iOS. */
export async function configureAudio() {
  if (modeSet) return;
  modeSet = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
  } catch {
    // web and some simulators don't support audio modes
  }
}

/**
 * Short one-shot sound effect. Returns a stable `play()` that restarts the clip.
 * The player is released automatically when the screen unmounts.
 */
export function useSoundEffect(name: SoundName, volume = 0.7) {
  const player = useAudioPlayer(sounds[name]);

  useEffect(() => {
    player.volume = volume;
  }, [player, volume]);

  return useCallback(() => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // ignore: audio is decorative
    }
  }, [player]);
}

/**
 * Looping ambience for one screen (the Me time explainer). Plays only while the
 * screen is focused: pushing the next screen stops it, coming back starts it again
 * from the top. It never leaks into the rest of onboarding.
 */
export function useAmbientLoop(
  name: SoundName,
  { muted, volume = 0.35 }: { muted: boolean; volume?: number },
) {
  const player = useAudioPlayer(sounds[name]);

  useFocusEffect(
    useCallback(() => {
      player.loop = true;
      player.volume = volume;
      try {
        player.seekTo(0);
        player.play();
      } catch {
        // autoplay can be blocked on web until the first tap
      }
      return () => {
        try {
          player.pause();
        } catch {
          // already released
        }
      };
    }, [player, volume]),
  );

  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);

  return player;
}

/**
 * Me time ambience. Plays `name` on a loop while `playing` is true and fades
 * smoothly when the sound changes, is muted, or the session ends. Pass
 * `name = null` for silence.
 */
export function useMeTimeAmbience(
  name: AmbienceName | null,
  { playing, muted, volume = 0.45 }: { playing: boolean; muted: boolean; volume?: number },
) {
  const player = useAudioPlayer(name ? ambience[name] : null);
  const fade = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    player.loop = true;
  }, [player]);

  useEffect(() => {
    if (fade.current) clearInterval(fade.current);
    const target = playing && !muted && name ? volume : 0;
    const start = player.volume ?? 0;
    if (target > 0) {
      try {
        player.play();
      } catch {
        // autoplay can be blocked on web until the first tap
      }
    }
    let step = 0;
    const steps = 12;
    fade.current = setInterval(() => {
      step += 1;
      try {
        player.volume = start + (target - start) * (step / steps);
        if (step >= steps) {
          if (fade.current) clearInterval(fade.current);
          if (target === 0) player.pause();
        }
      } catch {
        if (fade.current) clearInterval(fade.current);
      }
    }, 60);
    return () => {
      if (fade.current) clearInterval(fade.current);
    };
  }, [player, playing, muted, name, volume]);

  useEffect(
    () => () => {
      try {
        player.pause();
      } catch {
        // already released
      }
    },
    [player],
  );
}

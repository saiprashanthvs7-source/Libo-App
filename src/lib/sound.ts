import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useCallback, useEffect } from 'react';

import { sounds, type SoundName } from '@/constants/assets';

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

/** Looping ambience (Me time explainer). Starts on mount, stops on unmount. */
export function useAmbientLoop(
  name: SoundName,
  { muted, volume = 0.35 }: { muted: boolean; volume?: number },
) {
  const player = useAudioPlayer(sounds[name]);

  useEffect(() => {
    player.loop = true;
    player.volume = volume;
    try {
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
  }, [player, volume]);

  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);

  return player;
}

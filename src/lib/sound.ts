import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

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
 * The eight rising glow bells. `play(i)` plays the i-th note (0-based), holding on the
 * top note after the eighth, so a row of lit squares sounds like a little melody.
 */
export function useGlowNotes(volume = 0.55) {
  const notes = [
    useSoundEffect('glow1', volume),
    useSoundEffect('glow2', volume),
    useSoundEffect('glow3', volume),
    useSoundEffect('glow4', volume),
    useSoundEffect('glow5', volume),
    useSoundEffect('glow6', volume),
    useSoundEffect('glow7', volume),
    useSoundEffect('glow8', volume),
  ];
  const ref = useRef(notes);
  useEffect(() => {
    ref.current = notes;
  });
  return useCallback((i: number) => ref.current[Math.min(i, 7)]?.(), []);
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
  const { isLoaded } = useAudioPlayerStatus(player);
  const [focused, setFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  // Start only once the file has loaded: on Android an early play() is dropped.
  useEffect(() => {
    if (!isLoaded) return;
    try {
      player.loop = true;
      player.volume = volume;
      if (focused) {
        player.seekTo(0);
        player.play();
      } else {
        player.pause();
      }
    } catch {
      // autoplay can be blocked on web until the first tap
    }
  }, [player, isLoaded, focused, volume]);

  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);

  return player;
}

/**
 * Me time ambience. Plays `name` on a loop while `playing` is true and fades
 * smoothly when the sound changes, is muted, or the screen ends. Pass
 * `name = null` for silence.
 *
 * One player is kept for the whole screen and its source swapped with `replace()`.
 * Recreating the player per sound left the load status stale, so on Android every
 * sound except the first was asked to play before it had loaded and stayed silent.
 * Now playback starts only once the player itself reports the new file is loaded.
 */
export function useMeTimeAmbience(
  name: AmbienceName | null,
  { playing, muted, volume = 0.45 }: { playing: boolean; muted: boolean; volume?: number },
) {
  const player = useAudioPlayer(null);
  const fade = useRef<ReturnType<typeof setInterval> | null>(null);
  const [ready, setReady] = useState<AmbienceName | null>(null);
  const [focused, setFocused] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  // Swap the source, then wait until this file is really loaded.
  useEffect(() => {
    if (!name) return;
    let tries = 0;
    let poll: ReturnType<typeof setInterval> | null = null;
    try {
      player.pause();
      player.volume = 0;
      player.loop = true;
      player.replace(ambience[name]);
    } catch {
      return;
    }
    poll = setInterval(() => {
      tries += 1;
      let loaded = false;
      try {
        loaded = player.isLoaded;
      } catch {
        loaded = false;
      }
      if (loaded || tries > 80) {
        if (poll) clearInterval(poll);
        if (loaded) setReady(name);
      }
    }, 100);
    return () => {
      if (poll) clearInterval(poll);
    };
  }, [player, name]);

  useEffect(() => {
    if (fade.current) clearInterval(fade.current);
    const loaded = !!name && ready === name;
    const target = loaded && playing && focused && !muted ? volume : 0;
    if (!loaded && target === 0) {
      try {
        player.pause();
      } catch {
        // released
      }
      return;
    }
    const start = player.volume ?? 0;
    if (target > 0) {
      try {
        player.loop = true;
        if (!player.playing) player.play();
      } catch {
        // autoplay can be blocked on web until the first tap
      }
    }
    let step = 0;
    const steps = 14;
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
  }, [player, name, ready, playing, focused, muted, volume]);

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

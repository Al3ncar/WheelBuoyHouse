// import { useCallback, useEffect, useRef } from "react";

// import spinSound from "../assets/audio.mp3";

// export const useSpinAudio = (muted: boolean) => {
//   const audioRef = useRef<HTMLAudioElement | null>(null);

//   useEffect(() => {
//     const audio = new Audio(spinSound);
//     audio.preload = "auto";
//     audioRef.current = audio;
//     return () => {
//       audio.pause();
//       audioRef.current = null;
//     };
//   }, []);

//   const play = useCallback(() => {
//     const audio = audioRef.current;
//     if (!audio || muted) return;
//     audio.currentTime = 0; // áudio (~10s) dura o mesmo que o giro
//     audio.play().catch(() => {
//       /* autoplay bloqueado: o sorteio segue sem áudio */
//     });
//   }, [muted]);

//   const stop = useCallback(() => {
//     const audio = audioRef.current;
//     if (!audio) return;
//     audio.pause();
//     audio.currentTime = 0;
//   }, []);

//   return { play, stop };
// };

import { useCallback, useEffect, useRef } from "react";

import spinSound from "../assets/audio.mp3";
import { SPIN_DURATION_MS } from "../lib/wheel";

/** O áudio tem ~10s; o giro dura SPIN_DURATION_MS (9s). Os últimos ms viram fade-out. */
const FADE_MS = 700;

export const useSpinAudio = (muted: boolean) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeDelayRef = useRef<number | null>(null);
  const fadeRafRef = useRef<number | null>(null);

  const clearFade = useCallback(() => {
    if (fadeDelayRef.current !== null)
      window.clearTimeout(fadeDelayRef.current);
    if (fadeRafRef.current !== null) cancelAnimationFrame(fadeRafRef.current);
    fadeDelayRef.current = null;
    fadeRafRef.current = null;
  }, []);

  useEffect(() => {
    const audio = new Audio(spinSound);
    audio.preload = "auto";
    audioRef.current = audio;
    return () => {
      clearFade();
      audio.pause();
      audioRef.current = null;
    };
  }, [clearFade]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || muted) return;
    clearFade();
    audio.volume = 1;
    audio.currentTime = 0;
    audio.play().catch(() => {
      /* autoplay bloqueado: o sorteio segue sem áudio */
    });

    // Fade-out nos últimos FADE_MS, terminando junto com a roleta.
    fadeDelayRef.current = window.setTimeout(() => {
      const startedAt = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / FADE_MS);
        audio.volume = 1 - progress;
        fadeRafRef.current = progress < 1 ? requestAnimationFrame(step) : null;
      };
      fadeRafRef.current = requestAnimationFrame(step);
    }, SPIN_DURATION_MS - FADE_MS);
  }, [muted, clearFade]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    clearFade();
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 1;
  }, [clearFade]);

  return { play, stop };
};

import { useLayoutEffect } from "react";
import { PHONE, REDUCED_MOTION } from "./use-media-query.ts";

export interface MotionFrame {
  target: number;
  times: number[];
  speed: number;
  guided: boolean;
  autoAdvance: boolean;
  revealingResult?: boolean;
  previousTime?: number;
  tick?: number;
}

interface SessionPlayer {
  pause(): void;
  motionFrame(): MotionFrame | undefined;
  restoreMotion(frame: MotionFrame): void;
}

const KEY = "explorers:motion:v1";

/** Keep the URL at the last completed event. Only a reload of this tab and
 * this exact experiment can resume the unfinished move. */
function takeMotion(): MotionFrame | undefined {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return;
    sessionStorage.removeItem(KEY);
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    if (nav?.type !== "reload" || matchMedia(REDUCED_MOTION).matches) return;
    const { url, frame }: { url: string; frame: MotionFrame } = JSON.parse(raw);
    if (
      url === location.href &&
      Number.isInteger(frame.target) &&
      [0.5, 1, 2].includes(frame.speed) &&
      frame.times.every(Number.isFinite)
    )
      return frame;
  } catch {
    // Without session storage the completed event is still in the URL.
  }
}

export function usePlaybackSession(player: SessionPlayer) {
  useLayoutEffect(() => {
    const onVisibility = () => document.hidden && player.pause();
    const save = () => {
      if (matchMedia(PHONE).matches) return;
      const frame = player.motionFrame();
      try {
        if (frame) sessionStorage.setItem(KEY, JSON.stringify({ url: location.href, frame }));
        else sessionStorage.removeItem(KEY);
      } catch {
        // The lesson also works without storage.
      }
    };
    // Let scene attachment and the initial jump settle first (including StrictMode).
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted || matchMedia(PHONE).matches) return;
      const frame = takeMotion();
      if (frame) player.restoreMotion(frame);
    });
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      mounted = false;
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [player]);
}

// Reconstructed from the distributed Protocol Explorer JavaScript.
import { PHONE } from "@/lib/use-media-query.ts";
import type { CancelToken, PacketCursor } from "../types.ts";
let playbackSpeed = 1;
let playbackPaused = false;
const trackedAnimations = new Set<Animation>();
const pausedFrames: FrameRequestCallback[] = [];

function syncAnimationPlayback(animation: Animation) {
  animation.playbackRate = playbackSpeed;
  if (playbackPaused && animation.playState === "running") {
    // pause() alone takes effect on the next frame, after the link was copied.
    const time = animation.currentTime;
    animation.pause();
    if (time !== null && !matchMedia(PHONE).matches) animation.currentTime = time;
  }
  if (!playbackPaused && animation.playState === "paused") animation.play();
}

/** Shared playback controls for animation frames and Web Animations. */
const playbackClock = {
  get speed() {
    return playbackSpeed;
  },
  get paused() {
    return playbackPaused;
  },
  setSpeed(speed: number) {
    playbackSpeed = speed;
    trackedAnimations.forEach(syncAnimationPlayback);
  },
  pause() {
    playbackPaused = true;
    trackedAnimations.forEach(syncAnimationPlayback);
  },
  resume() {
    playbackPaused = false;
    trackedAnimations.forEach(syncAnimationPlayback);
    for (const tick of pausedFrames.splice(0)) requestAnimationFrame(tick);
  },
  track(animation: Animation) {
    trackedAnimations.add(animation);
    syncAnimationPlayback(animation);
    const untrack = () => trackedAnimations.delete(animation);
    animation.addEventListener("finish", untrack);
    animation.addEventListener("cancel", untrack);
    return animation;
  },
};

/**
 * Advance in playback time: pauses consume no time, and speed changes apply
 * from the next frame. A duration callback allows the view to change mid-wait.
 * Cancellation resolves normally; callers discard stale work using the token.
 * When supplied, the cursor records exactly the time of the last drawn frame.
 */
function animateWithClock(
  duration: number | (() => number),
  token: CancelToken,
  onFrame: (progress: number) => void = () => {},
  cursor = { elapsed: 0 },
) {
  return new Promise<void>((resolve) => {
    let previousTimestamp: number | null = null;
    function tick(timestamp: number) {
      if (token.cancelled) {
        resolve();
        return;
      }
      if (previousTimestamp !== null && !playbackPaused) {
        cursor.elapsed += (timestamp - previousTimestamp) * playbackSpeed;
      }
      previousTimestamp = timestamp;
      const currentDuration = typeof duration === "function" ? duration() : duration;
      const progress =
        currentDuration > 0 ? Math.max(0, Math.min(1, cursor.elapsed / currentDuration)) : 1;
      onFrame(progress);
      if (progress >= 1) resolve();
      else if (playbackPaused) {
        // Draw even a first frame held by a quiz, then wait without polling.
        previousTimestamp = null;
        pausedFrames.push(tick);
      } else requestAnimationFrame(tick);
    }
    if (playbackPaused) tick(0);
    else requestAnimationFrame(tick);
  });
}

/** Rebuild completed legs at their endpoints without replaying their delays or effects. */
export function packetClock(token: CancelToken, cursor: PacketCursor) {
  let next = 0;
  return async (duration: number, draw?: (progress: number) => void) => {
    const segment = next++;
    if (segment < cursor.segment) {
      draw?.(1);
      return false;
    }
    if (segment > cursor.segment) {
      cursor.segment = segment;
      cursor.elapsed = 0;
    }
    // A reload can start between departure and the next animation frame.
    if (!playbackPaused && cursor.elapsed === 0) draw?.(0);
    await animateWithClock(duration, token, draw, cursor);
    return !token.cancelled;
  };
}
const waitWithClock = (duration: number | (() => number), token: CancelToken) =>
  animateWithClock(duration, token);
export { animateWithClock, playbackClock, waitWithClock };

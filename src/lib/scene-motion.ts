/** Web Animations for one event, including moves that run in parallel.
 * Rebuilding that event creates the same animations in order. Finish the
 * preceding ones immediately, then hold each live animation at its own time. */
export class SceneMotion {
  private clocks: (Animation | null)[] = [];
  private speed: number;
  private paused: boolean;
  private restored?: number[];
  cancelled = false;

  constructor(speed: number, restored?: number[]) {
    this.speed = speed;
    this.restored = restored;
    this.paused = !!restored;
  }

  get times() {
    return this.clocks.map((a) => (a ? Number(a.currentTime) : -1));
  }

  async track(animation: Animation) {
    const index = this.clocks.push(animation) - 1;
    const elapsed = this.restored?.[index];
    animation.playbackRate = this.speed;
    if (elapsed === -1) {
      animation.finish();
    } else if (this.paused) {
      animation.pause();
      if (elapsed !== undefined) animation.currentTime = elapsed;
    }
    await animation.finished.catch(() => {});
    this.clocks[index] = null;
  }

  setSpeed(speed: number) {
    this.speed = speed;
    for (const a of this.clocks) a?.updatePlaybackRate(speed);
  }

  pause() {
    this.paused = true;
    for (const a of this.clocks) a?.pause();
  }

  resume() {
    this.paused = false;
    for (const a of this.clocks) a?.play();
  }

  finish() {
    for (const a of this.clocks) a?.finish();
  }

  cancel() {
    this.cancelled = true;
    for (const a of this.clocks) a?.cancel();
  }
}

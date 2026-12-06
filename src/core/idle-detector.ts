import { timings } from './character-state';

export class IdleDetector {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private durationMs: number = timings.sleepMs;
  private lastActivity: number | undefined;

  constructor(private readonly onIdle: () => void) {}

  setDuration(minutes: number): void {
    this.durationMs = minutes * 60_000;
    if (this.timer !== undefined) this.schedule();
  }

  reset(): void {
    this.lastActivity = Date.now();
    this.schedule();
  }

  private schedule(): void {
    this.stop();
    if (this.durationMs === 0 || this.lastActivity === undefined) return;
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        this.onIdle();
      },
      Math.max(0, this.durationMs - (Date.now() - this.lastActivity)),
    );
  }

  stop(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    // Keep the last activity only until the next reset; it is never persisted.
  }
}

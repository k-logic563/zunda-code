import { timings } from './character-state';

export function taskReaction(
  exitCode: number | undefined,
): 'HAPPY' | 'ERROR' | undefined {
  if (exitCode === undefined) return undefined;
  return exitCode === 0 ? 'HAPPY' : 'ERROR';
}

export class DiagnosticTracker {
  private baseline: number | undefined;
  private lastReaction = -Infinity;

  reset(count: number): void {
    this.baseline = count;
  }

  update(count: number, now: number): boolean {
    const previous = this.baseline;
    this.baseline = count;
    if (
      previous === undefined ||
      count <= previous ||
      now - this.lastReaction < timings.diagnosticCooldownMs
    )
      return false;
    this.lastReaction = now;
    return true;
  }
}

export class SaveTracker {
  private lastReaction = -Infinity;

  accept(now: number): boolean {
    if (now - this.lastReaction < timings.saveCooldownMs) return false;
    this.lastReaction = now;
    return true;
  }
}

export const breakTimings = {
  workMs: 30 * 60_000,
  inactivityMs: 5 * 60_000,
  cooldownMs: 30 * 60_000,
} as const;

export class BreakReminder {
  private started: number | undefined;
  private lastActivity: number | undefined;
  private lastSuggestion = -Infinity;

  activity(now: number): void {
    if (
      this.lastActivity === undefined ||
      now - this.lastActivity >= breakTimings.inactivityMs
    )
      this.started = now;
    this.lastActivity = now;
  }

  shouldSuggest(now: number): boolean {
    if (
      this.started === undefined ||
      this.lastActivity === undefined ||
      now - this.lastActivity >= breakTimings.inactivityMs
    ) {
      this.reset();
      return false;
    }
    if (
      now - this.started < breakTimings.workMs ||
      now - this.lastSuggestion < breakTimings.cooldownMs
    )
      return false;
    this.lastSuggestion = now;
    return true;
  }

  reset(): void {
    this.started = undefined;
    this.lastActivity = undefined;
    this.lastSuggestion = -Infinity;
  }
}

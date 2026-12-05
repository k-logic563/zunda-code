import { describe, expect, it } from 'vitest';
import { BreakReminder, breakTimings } from '../../src/core/break-reminder';

describe('BreakReminder', () => {
  it('requires continuous sampled activity for 30 minutes and resets after five minutes', () => {
    const reminder = new BreakReminder();
    reminder.activity(0);
    for (let time = 60_000; time <= breakTimings.workMs; time += 60_000)
      reminder.activity(time);
    expect(reminder.shouldSuggest(breakTimings.workMs)).toBe(true);
    expect(reminder.shouldSuggest(breakTimings.workMs + 1)).toBe(false);
    reminder.activity(breakTimings.workMs + breakTimings.inactivityMs + 1);
    expect(
      reminder.shouldSuggest(
        breakTimings.workMs + breakTimings.inactivityMs + 1,
      ),
    ).toBe(false);
    reminder.reset();
    expect(reminder.shouldSuggest(100_000_000)).toBe(false);
  });
});

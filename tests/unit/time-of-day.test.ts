import { describe, expect, it } from 'vitest';
import { nextTimeBoundaryMs, timeOfDay } from '../../src/core/time-of-day';

describe('local time of day', () => {
  it('changes at the four local boundaries across midnight', () => {
    const at = (hour: number) => new Date(2026, 0, 1, hour);
    expect(timeOfDay(at(4))).toBe('NIGHT');
    expect(timeOfDay(at(5))).toBe('MORNING');
    expect(timeOfDay(at(11))).toBe('DAYTIME');
    expect(timeOfDay(at(17))).toBe('EVENING');
    expect(timeOfDay(at(20))).toBe('NIGHT');
    expect(nextTimeBoundaryMs(at(23))).toBe(6 * 60 * 60_000);
  });
});

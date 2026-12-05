import { describe, expect, it } from 'vitest';
import {
  DiagnosticTracker,
  SaveTracker,
  taskReaction,
} from '../../src/core/events';

describe('event policies', () => {
  it('groups saves and only reacts to increased diagnostic counts', () => {
    const saves = new SaveTracker();
    expect(saves.accept(10000)).toBe(true);
    expect(saves.accept(11000)).toBe(false);
    expect(saves.accept(15000)).toBe(true);
    const diagnostics = new DiagnosticTracker();
    expect(diagnostics.update(2, 10000)).toBe(false);
    expect(diagnostics.update(2, 11000)).toBe(false);
    expect(diagnostics.update(3, 12000)).toBe(true);
    expect(diagnostics.update(4, 13000)).toBe(false);
    diagnostics.reset(6);
    expect(diagnostics.update(6, 18000)).toBe(false);
    expect(diagnostics.update(7, 19000)).toBe(true);
  });

  it('uses only known task exit codes', () => {
    expect(taskReaction(0)).toBe('HAPPY');
    expect(taskReaction(1)).toBe('ERROR');
    expect(taskReaction(undefined)).toBeUndefined();
  });
});

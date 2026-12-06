import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CharacterStateMachine } from '../../src/core/state-machine';
import { timings } from '../../src/core/character-state';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('CharacterStateMachine', () => {
  it('interacts without interrupting higher reactions and wakes from sleep', () => {
    const machine = new CharacterStateMachine(() => {});
    machine.start();
    expect(machine.interact()).toBe('INTERACTING');
    expect(machine.state).toBe('INTERACTING');
    expect(machine.interact()).toBeUndefined();
    vi.advanceTimersByTime(timings.interactionMs);
    expect(machine.state).toBe('IDLE');
    machine.react('ERROR', 3000);
    expect(machine.interact()).toBeUndefined();
    vi.advanceTimersByTime(3000 + timings.sleepMs);
    expect(machine.state).toBe('SLEEPING');
    expect(machine.interact()).toBe('WAKE_UP');
    expect(machine.state).toBe('INTERACTING');
    vi.advanceTimersByTime(timings.interactionMs);
    expect(machine.state).toBe('IDLE');
    machine.stop();
  });
  it('starts idle, groups edits, and returns after three seconds', () => {
    const changes: string[] = [];
    const machine = new CharacterStateMachine((state) => changes.push(state));
    machine.start();
    expect(machine.state).toBe('IDLE');
    machine.edit();
    vi.advanceTimersByTime(2000);
    machine.edit();
    expect(changes).toEqual(['WORKING']);
    vi.advanceTimersByTime(2999);
    expect(machine.state).toBe('WORKING');
    vi.advanceTimersByTime(1);
    expect(machine.state).toBe('IDLE');
    machine.stop();
  });

  it('returns from HAPPY to the current base state and keeps ERROR priority', () => {
    const changes: string[] = [];
    const machine = new CharacterStateMachine((state) => changes.push(state));
    machine.start();
    machine.edit();
    machine.react('HAPPY', 1500);
    machine.react('ERROR', 3000);
    machine.react('HAPPY', 1500);
    expect(machine.state).toBe('ERROR');
    vi.advanceTimersByTime(3000);
    expect(machine.state).toBe('IDLE');
    expect(changes).toEqual(['WORKING', 'HAPPY', 'ERROR', 'IDLE']);
    machine.stop();
  });

  it('returns to WORKING when a reaction ends during editing', () => {
    const machine = new CharacterStateMachine(() => {});
    machine.start();
    machine.react('HAPPY', 1500);
    vi.advanceTimersByTime(1000);
    machine.edit();
    vi.advanceTimersByTime(500);
    expect(machine.state).toBe('WORKING');
    machine.stop();
  });

  it('sleeps after inactivity, wakes on activity, and clears hidden timers', () => {
    const machine = new CharacterStateMachine(() => {});
    machine.start();
    vi.advanceTimersByTime(timings.sleepMs);
    expect(machine.state).toBe('SLEEPING');
    machine.activity();
    expect(machine.state).toBe('IDLE');
    machine.stop();
    vi.advanceTimersByTime(timings.sleepMs * 2);
    expect(machine.state).toBe('IDLE');
    machine.start();
    expect(machine.state).toBe('IDLE');
    machine.stop();
  });

  it('can disable sleep and recalculate its timer', () => {
    const machine = new CharacterStateMachine(() => {});
    machine.setSleepAfterMinutes(0);
    machine.start();
    vi.advanceTimersByTime(timings.sleepMs * 2);
    expect(machine.state).toBe('IDLE');
    machine.setSleepAfterMinutes(1);
    vi.advanceTimersByTime(60_000);
    expect(machine.state).toBe('SLEEPING');
    machine.setSleepAfterMinutes(0);
    expect(machine.state).toBe('IDLE');
    machine.stop();
  });

  it('recalculates sleep from the last activity when the interval changes', () => {
    const machine = new CharacterStateMachine(() => {});
    machine.setSleepAfterMinutes(2);
    machine.start();
    vi.advanceTimersByTime(60_000);
    machine.setSleepAfterMinutes(1);
    vi.advanceTimersByTime(0);
    expect(machine.state).toBe('SLEEPING');
    machine.stop();
  });
});

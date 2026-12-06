import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DialogueController,
  dialogueTimings,
} from '../../src/core/dialogue-controller';
import { DialogueSelector } from '../../src/core/dialogue';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
});
afterEach(() => vi.useRealTimers());

describe('DialogueController', () => {
  it('hides speech after four seconds and respects priority and save cooldown', () => {
    const shown: (string | null)[] = [];
    const controller = new DialogueController(
      (text) => shown.push(text),
      new DialogueSelector(() => 0),
      () => 0.5,
    );
    controller.start();
    expect(controller.speak('HAPPY_SAVE', 0)).toBe(true);
    expect(controller.speak('IDLE', 1)).toBe(false);
    expect(controller.speak('ERROR', 2)).toBe(true);
    expect(controller.speak('HAPPY_SAVE', 3)).toBe(false);
    vi.advanceTimersByTime(dialogueTimings.displayMs);
    expect(shown.at(-1)).toBeNull();
    controller.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('speaks infrequently, selects rare only while idle or working, and stops on hide', () => {
    const shown: (string | null)[] = [];
    const controller = new DialogueController(
      (text) => shown.push(text),
      new DialogueSelector(() => 0),
      () => 0,
    );
    controller.start();
    vi.advanceTimersByTime(dialogueTimings.idleMinMs);
    expect(shown.at(-1)).toContain('ボクを見てる暇');
    controller.setState('SLEEPING');
    const count = shown.length;
    vi.advanceTimersByTime(200_000);
    expect(shown.length).toBe(count);
    controller.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not show rare or break speech while sleeping and does not queue low-priority speech', () => {
    const shown: (string | null)[] = [];
    const controller = new DialogueController(
      (text) => shown.push(text),
      new DialogueSelector(() => 0),
      () => 0,
    );
    controller.start();
    expect(controller.speak('ERROR', 0)).toBe(true);
    expect(controller.speak('BREAK', 1)).toBe(false);
    controller.setState('SLEEPING');
    expect(controller.speak('RARE', 2)).toBe(false);
    vi.advanceTimersByTime(dialogueTimings.displayMs);
    expect(shown.at(-1)).toBeNull();
    controller.stop();
  });

  it('recalculates frequency without adding timers and can disable rare speech', () => {
    const shown: (string | null)[] = [];
    const controller = new DialogueController(
      (text) => shown.push(text),
      new DialogueSelector(() => 0),
      () => 0,
    );
    controller.configure('quiet', false, false, 30);
    controller.start();
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(179_999);
    expect(shown).toEqual([]);
    controller.configure('chatty', false, false, 30);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(30_000);
    expect(shown.at(-1)).toContain('のんびり');
    expect(controller.speak('RARE')).toBe(false);
    expect(controller.speak('BREAK')).toBe(false);
    controller.stop();
    expect(vi.getTimerCount()).toBe(0);
  });
});

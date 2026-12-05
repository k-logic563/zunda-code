import { describe, expect, it } from 'vitest';
import { DialogueSelector, dialogues } from '../../src/core/dialogue';

describe('dialogue selection', () => {
  it('has separate save and task-success dialogue and avoids recent lines', () => {
    expect(dialogues.HAPPY_SAVE).not.toEqual(dialogues.HAPPY_SUCCESS);
    const selector = new DialogueSelector(() => 0);
    const first = selector.select('IDLE');
    expect(selector.select('IDLE')).not.toBe(first);
    expect(selector.select('HAPPY_SAVE')).toBe(dialogues.HAPPY_SAVE[0]);
    expect(selector.select('HAPPY_SUCCESS')).toBe(dialogues.HAPPY_SUCCESS[0]);
  });

  it('handles empty, one-line and unknown categories', () => {
    const selector = new DialogueSelector(() => 0.8, {
      IDLE: ['only'],
      EMPTY: [],
    });
    expect(selector.select('IDLE')).toBe('only');
    expect(selector.select('IDLE')).toBe('only');
    expect(selector.select('EMPTY')).toBeUndefined();
    expect(selector.select('unknown')).toBe('only');
    expect(
      new DialogueSelector(() => 0, { IDLE: [] }).select('unknown'),
    ).toBeUndefined();
  });
});

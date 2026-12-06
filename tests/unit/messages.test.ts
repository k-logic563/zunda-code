import { describe, expect, it } from 'vitest';
import {
  isExtensionMessage,
  isWebviewMessage,
} from '../../src/shared/messages';

describe('webview protocol', () => {
  it('accepts only bounded state and ready messages', () => {
    expect(
      isExtensionMessage({
        type: 'stateChanged',
        state: 'WORKING',
        sequence: 1,
      }),
    ).toBe(true);
    expect(
      isExtensionMessage({
        type: 'stateChanged',
        state: 'INVALID',
        sequence: 1,
      }),
    ).toBe(false);
    expect(
      isExtensionMessage({ type: 'stateChanged', state: 'IDLE', sequence: -1 }),
    ).toBe(false);
    expect(
      isExtensionMessage({
        type: 'stateChanged',
        state: 'IDLE',
        sequence: 1,
        command: 'run',
      }),
    ).toBe(false);
    expect(isWebviewMessage({ type: 'ready' })).toBe(true);
    expect(isWebviewMessage({ type: 'characterClicked' })).toBe(true);
    expect(isWebviewMessage({ type: 'characterClicked', command: 'run' })).toBe(
      false,
    );
    expect(
      isExtensionMessage({
        type: 'dialogueChanged',
        text: '<img>',
        sequence: 2,
      }),
    ).toBe(true);
    expect(
      isExtensionMessage({
        type: 'dialogueChanged',
        text: 'x'.repeat(121),
        sequence: 2,
      }),
    ).toBe(false);
    expect(
      isExtensionMessage({
        type: 'timeOfDayChanged',
        timeOfDay: 'NIGHT',
        sequence: 3,
      }),
    ).toBe(true);
    expect(
      isExtensionMessage({
        type: 'timeOfDayChanged',
        timeOfDay: 'LUNCH',
        sequence: 3,
      }),
    ).toBe(false);
    expect(isWebviewMessage({ type: 'ready', path: '/tmp/file' })).toBe(false);
    expect(
      isExtensionMessage({
        type: 'appearanceChanged',
        animationEnabled: false,
        interactionEnabled: true,
        spriteSize: 'large',
        sequence: 4,
      }),
    ).toBe(true);
    expect(
      isExtensionMessage({
        type: 'appearanceChanged',
        animationEnabled: 'no',
        interactionEnabled: true,
        spriteSize: 'large',
        sequence: 4,
      }),
    ).toBe(false);
    expect(
      isExtensionMessage({
        type: 'appearanceChanged',
        animationEnabled: true,
        interactionEnabled: true,
        spriteSize: 'huge',
        sequence: 4,
      }),
    ).toBe(false);
  });
});

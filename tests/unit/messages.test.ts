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
    expect(isWebviewMessage({ type: 'ready', path: '/tmp/file' })).toBe(false);
  });
});

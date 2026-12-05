import { isCharacterState, type CharacterState } from '../core/character-state';

export type ExtensionMessage = {
  type: 'stateChanged';
  state: CharacterState;
  sequence: number;
};
export type WebviewMessage = { type: 'ready' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  return (
    isRecord(value) &&
    Object.keys(value).length === 3 &&
    value.type === 'stateChanged' &&
    isCharacterState(value.state) &&
    typeof value.sequence === 'number' &&
    Number.isSafeInteger(value.sequence) &&
    value.sequence >= 0
  );
}

export function isWebviewMessage(value: unknown): value is WebviewMessage {
  return (
    isRecord(value) && Object.keys(value).length === 1 && value.type === 'ready'
  );
}

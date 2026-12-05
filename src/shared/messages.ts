import { isCharacterState, type CharacterState } from '../core/character-state';
import { isTimeOfDay, type TimeOfDay } from '../core/time-of-day';

export type ExtensionMessage =
  | { type: 'stateChanged'; state: CharacterState; sequence: number }
  | { type: 'dialogueChanged'; text: string | null; sequence: number }
  | { type: 'timeOfDayChanged'; timeOfDay: TimeOfDay; sequence: number };
export type WebviewMessage = { type: 'ready' } | { type: 'characterClicked' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 3 ||
    !Number.isSafeInteger(value.sequence) ||
    (value.sequence as number) < 0
  )
    return false;
  if (value.type === 'stateChanged') return isCharacterState(value.state);
  if (value.type === 'timeOfDayChanged') return isTimeOfDay(value.timeOfDay);
  if (value.type === 'dialogueChanged')
    return (
      value.text === null ||
      (typeof value.text === 'string' && value.text.length <= 120)
    );
  return false;
}

export function isWebviewMessage(value: unknown): value is WebviewMessage {
  return (
    isRecord(value) &&
    Object.keys(value).length === 1 &&
    (value.type === 'ready' || value.type === 'characterClicked')
  );
}

import { isCharacterState, type CharacterState } from '../core/character-state';
import { isTimeOfDay, type TimeOfDay } from '../core/time-of-day';
import type { SpriteSize } from '../config/settings';

export type ExtensionMessage =
  | { type: 'stateChanged'; state: CharacterState; sequence: number }
  | { type: 'dialogueChanged'; text: string | null; sequence: number }
  | { type: 'timeOfDayChanged'; timeOfDay: TimeOfDay; sequence: number }
  | {
      type: 'appearanceChanged';
      animationEnabled: boolean;
      interactionEnabled: boolean;
      spriteSize: SpriteSize;
      sequence: number;
    };
export type WebviewMessage = { type: 'ready' } | { type: 'characterClicked' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  if (
    !isRecord(value) ||
    (Object.keys(value).length !== 3 && Object.keys(value).length !== 5) ||
    !Number.isSafeInteger(value.sequence) ||
    (value.sequence as number) < 0
  )
    return false;
  if (value.type === 'stateChanged')
    return Object.keys(value).length === 3 && isCharacterState(value.state);
  if (value.type === 'timeOfDayChanged')
    return Object.keys(value).length === 3 && isTimeOfDay(value.timeOfDay);
  if (value.type === 'dialogueChanged')
    return (
      Object.keys(value).length === 3 &&
      (value.text === null ||
        (typeof value.text === 'string' && value.text.length <= 120))
    );
  if (value.type === 'appearanceChanged')
    return (
      Object.keys(value).length === 5 &&
      typeof value.animationEnabled === 'boolean' &&
      typeof value.interactionEnabled === 'boolean' &&
      (value.spriteSize === 'auto' ||
        value.spriteSize === 'small' ||
        value.spriteSize === 'medium' ||
        value.spriteSize === 'large')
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

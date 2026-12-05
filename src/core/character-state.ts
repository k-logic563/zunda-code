export const characterStates = [
  'IDLE',
  'WORKING',
  'HAPPY',
  'ERROR',
  'SLEEPING',
  'INTERACTING',
] as const;

export type CharacterState = (typeof characterStates)[number];
export type BaseState = Extract<
  CharacterState,
  'IDLE' | 'WORKING' | 'SLEEPING'
>;
export type ReactionState = Extract<
  CharacterState,
  'HAPPY' | 'ERROR' | 'INTERACTING'
>;

export const timings = {
  editStopMs: 3_000,
  sleepMs: 10 * 60_000,
  saveHappyMs: 1_500,
  taskReactionMs: 3_000,
  diagnosticReactionMs: 3_000,
  saveCooldownMs: 5_000,
  diagnosticDebounceMs: 350,
  diagnosticCooldownMs: 5_000,
  interactionMs: 2_000,
  interactionCooldownMs: 1_500,
} as const;

export function isCharacterState(value: unknown): value is CharacterState {
  return characterStates.some((state) => state === value);
}

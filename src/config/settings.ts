import * as vscode from 'vscode';

export type DialogueFrequency = 'quiet' | 'normal' | 'chatty';
export type SpriteSize = 'auto' | 'small' | 'medium' | 'large';
export type ZundaSettings = {
  characterEnabled: boolean;
  animationEnabled: boolean;
  spriteSize: SpriteSize;
  dialogueEnabled: boolean;
  dialogueFrequency: DialogueFrequency;
  rareEnabled: boolean;
  reactionsEnabled: boolean;
  interactionEnabled: boolean;
  timeOfDayEnabled: boolean;
  sleepAfterMinutes: number;
  breakReminderEnabled: boolean;
  breakIntervalMinutes: number;
};

export const defaults: Readonly<ZundaSettings> = {
  characterEnabled: true,
  animationEnabled: true,
  spriteSize: 'auto',
  dialogueEnabled: true,
  dialogueFrequency: 'normal',
  rareEnabled: true,
  reactionsEnabled: true,
  interactionEnabled: true,
  timeOfDayEnabled: true,
  sleepAfterMinutes: 10,
  breakReminderEnabled: true,
  breakIntervalMinutes: 30,
};

export const settingKeys = [
  'character.enabled',
  'animation.enabled',
  'appearance.spriteSize',
  'dialogue.enabled',
  'dialogue.frequency',
  'dialogue.rare.enabled',
  'reactions.enabled',
  'interaction.enabled',
  'appearance.timeOfDay.enabled',
  'idle.sleepAfterMinutes',
  'breakReminder.enabled',
  'breakReminder.intervalMinutes',
] as const;

function boolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function integer(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : fallback;
}

export function normalizeSettings(
  get: (key: string) => unknown,
): ZundaSettings {
  const frequency = get('dialogue.frequency');
  const size = get('appearance.spriteSize');
  return {
    characterEnabled: boolean(
      get('character.enabled'),
      defaults.characterEnabled,
    ),
    animationEnabled: boolean(
      get('animation.enabled'),
      defaults.animationEnabled,
    ),
    spriteSize:
      size === 'small' || size === 'medium' || size === 'large' ? size : 'auto',
    dialogueEnabled: boolean(get('dialogue.enabled'), defaults.dialogueEnabled),
    dialogueFrequency:
      frequency === 'quiet' || frequency === 'chatty' ? frequency : 'normal',
    rareEnabled: boolean(get('dialogue.rare.enabled'), defaults.rareEnabled),
    reactionsEnabled: boolean(
      get('reactions.enabled'),
      defaults.reactionsEnabled,
    ),
    interactionEnabled: boolean(
      get('interaction.enabled'),
      defaults.interactionEnabled,
    ),
    timeOfDayEnabled: boolean(
      get('appearance.timeOfDay.enabled'),
      defaults.timeOfDayEnabled,
    ),
    sleepAfterMinutes: integer(
      get('idle.sleepAfterMinutes'),
      defaults.sleepAfterMinutes,
      0,
      120,
    ),
    breakReminderEnabled: boolean(
      get('breakReminder.enabled'),
      defaults.breakReminderEnabled,
    ),
    breakIntervalMinutes: integer(
      get('breakReminder.intervalMinutes'),
      defaults.breakIntervalMinutes,
      15,
      120,
    ),
  };
}

export function readSettings(): ZundaSettings {
  const configuration = vscode.workspace.getConfiguration('zundaCode');
  return normalizeSettings((key) => configuration.get<unknown>(key));
}

export function affectsZundaSettings(
  event: vscode.ConfigurationChangeEvent,
): boolean {
  return settingKeys.some((key) =>
    event.affectsConfiguration(`zundaCode.${key}`),
  );
}

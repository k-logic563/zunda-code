import { describe, expect, it, vi } from 'vitest';
import type * as vscode from 'vscode';
vi.mock('vscode', () => ({
  workspace: { getConfiguration: () => ({ get: () => undefined }) },
}));
import manifest from '../../package.json';
import {
  affectsZundaSettings,
  defaults,
  normalizeSettings,
  settingKeys,
} from '../../src/config/settings';
import { frequencyTimings } from '../../src/core/dialogue-controller';

describe('Zunda Code settings', () => {
  const properties = manifest.contributes.configuration.properties;

  it('contributes each setting with its runtime default and application scope', () => {
    for (const key of settingKeys) {
      expect(
        properties[`zundaCode.${key}` as keyof typeof properties],
      ).toBeDefined();
      expect(
        properties[`zundaCode.${key}` as keyof typeof properties].scope,
      ).toBe('application');
    }
    expect(
      normalizeSettings(
        (key) =>
          properties[`zundaCode.${key}` as keyof typeof properties].default,
      ),
    ).toEqual(defaults);
  });

  it('rejects invalid types and out of range values', () => {
    const settings = normalizeSettings(
      (key) =>
        ({
          'character.enabled': 'false',
          'appearance.spriteSize': 'huge',
          'dialogue.frequency': 'loud',
          'idle.sleepAfterMinutes': 121,
          'breakReminder.intervalMinutes': 14,
        })[key as 'character.enabled'],
    );
    expect(settings).toEqual(defaults);
    expect(
      normalizeSettings((key) => ({ 'idle.sleepAfterMinutes': 0 })[key])
        .sleepAfterMinutes,
    ).toBe(0);
  });

  it('uses the three specified speech intervals', () => {
    expect(frequencyTimings.quiet.idleMinMs).toBe(180_000);
    expect(frequencyTimings.normal.workingMinMs).toBe(90_000);
    expect(frequencyTimings.chatty.saveCooldownMs).toBe(15_000);
  });

  it('ignores unrelated configuration changes', () => {
    const event = (changed: string) =>
      ({
        affectsConfiguration: (key: string) => key === changed,
      }) as vscode.ConfigurationChangeEvent;
    expect(affectsZundaSettings(event('editor.fontSize'))).toBe(false);
    expect(affectsZundaSettings(event('zundaCode.animation.enabled'))).toBe(
      true,
    );
  });
});

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(process.cwd());
const manifest = JSON.parse(
  readFileSync(resolve(root, 'package.json'), 'utf8'),
) as {
  contributes: { themes: { label: string; uiTheme: string; path: string }[] };
  activationEvents?: string[];
};
const contribution = manifest.contributes.themes.find(
  (theme) => theme.label === 'Zunda Dark',
);
const themePath = resolve(root, contribution?.path ?? '');
const theme = JSON.parse(readFileSync(themePath, 'utf8')) as {
  type: string;
  semanticHighlighting: boolean;
  colors: Record<string, string>;
  tokenColors: { settings: { foreground?: string } }[];
  semanticTokenColors: Record<string, string>;
};

function luminance(hex: string): number {
  const channels = hex.match(/[a-f\d]{2}/gi)?.map((part) => {
    const value = parseInt(part, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  if (!channels || channels.length !== 3)
    throw new Error(`Invalid opaque color: ${hex}`);
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (values[0]! + 0.05) / (values[1]! + 0.05);
}

describe('Zunda Dark', () => {
  it('is registered as a static dark theme without activation', () => {
    expect(contribution).toEqual({
      label: 'Zunda Dark',
      uiTheme: 'vs-dark',
      path: './themes/zunda-dark.json',
    });
    expect(manifest.activationEvents).toEqual([]);
    expect(existsSync(themePath)).toBe(true);
    expect(theme.type).toBe('dark');
    expect(theme.semanticHighlighting).toBe(true);
  });

  it('defines essential workbench colors and valid color values', () => {
    for (const key of [
      'editor.background',
      'editor.foreground',
      'sideBar.background',
      'activityBar.background',
      'statusBar.background',
      'focusBorder',
      'editor.selectionBackground',
      'editorError.foreground',
      'editorWarning.foreground',
      'editorInfo.foreground',
    ]) {
      expect(theme.colors[key], key).toBeDefined();
    }
    for (const color of Object.values(theme.colors)) {
      expect(color).toMatch(/^#[\da-f]{6}(?:[\da-f]{2})?$/i);
    }
    for (const rule of theme.tokenColors) {
      if (rule.settings.foreground)
        expect(rule.settings.foreground).toMatch(/^#[\da-f]{6}$/i);
    }
    for (const color of Object.values(theme.semanticTokenColors)) {
      expect(color).toMatch(/^#[\da-f]{6}$/i);
    }
  });

  it('keeps main text pairs at or above 4.5:1 contrast', () => {
    for (const [foreground, background] of [
      ['editor.foreground', 'editor.background'],
      ['sideBar.foreground', 'sideBar.background'],
      ['statusBar.foreground', 'statusBar.background'],
      ['input.foreground', 'input.background'],
      ['button.foreground', 'button.background'],
      ['descriptionForeground', 'sideBar.background'],
    ]) {
      expect(
        contrast(theme.colors[foreground]!, theme.colors[background]!),
        `${foreground} / ${background}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});

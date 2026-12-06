import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createAnimationCss,
  parseSpriteManifest,
} from '../../src/webview/animation.mts';

const root = resolve(process.cwd(), 'assets/sprites/zundamon');
const input = JSON.parse(
  readFileSync(resolve(root, 'manifest.json'), 'utf8'),
) as unknown;

describe('sprite manifest', () => {
  it('validates five images and their dimensions', () => {
    const manifest = parseSpriteManifest(input);
    for (const [state, animation] of Object.entries(manifest.animations)) {
      expect(animation.src).toBe(`${state}.png`);
      const png = readFileSync(resolve(root, animation.src));
      expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect([png.readUInt32BE(16), png.readUInt32BE(20), png[25]]).toEqual([
        256, 64, 6,
      ]);
      expect(
        animation.frames.every((frame) => frame.index >= 0 && frame.index < 4),
      ).toBe(true);
    }
  });

  it('generates loop and single-play CSS using manifest timing', () => {
    const css = createAnimationCss(input);
    expect(css).toContain('animation: working 1230ms steps(1, end) infinite');
    expect(css).toContain('animation: happy 1400ms steps(1, end) 1 forwards');
    expect(css).toContain('animation: error 2000ms steps(1, end) 1 forwards');
    expect(css).toContain('0% { transform: translateX(-25%); }');
    expect(css).toContain('100% { transform: translateX(-75%); }');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain(
      '.sprite-sheet[data-state="SLEEPING"] { transform: translateX(-25%) !important; }',
    );
    expect(css).toContain(
      '.room[data-animation-enabled="false"] .sprite-sheet { animation: none !important; }',
    );
    expect(css).toContain(
      '.room[data-animation-enabled="false"] .sprite-sheet[data-state="SLEEPING"] { transform: translateX(-25%) !important; }',
    );
  });

  it('rejects invalid dimensions, references, frames, and timing', () => {
    const manifest = structuredClone(input) as Record<string, unknown>;
    expect(() =>
      parseSpriteManifest({ ...manifest, frameWidth: 32 }),
    ).toThrow();
    const animations = manifest.animations as Record<
      string,
      Record<string, unknown>
    >;
    animations.happy!.src = 'missing.png';
    expect(() => parseSpriteManifest(manifest)).toThrow();
    animations.happy!.src = 'happy.png';
    animations.happy!.frames = [{ index: 4, durationMs: 1 }];
    expect(() => parseSpriteManifest(manifest)).toThrow();
    animations.happy!.frames = [{ index: 0, durationMs: 0 }];
    expect(() => parseSpriteManifest(manifest)).toThrow();
  });
});

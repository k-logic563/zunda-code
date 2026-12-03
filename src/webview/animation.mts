type IdleFrame = { index: number; durationMs: number };

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Invalid sprite manifest');
  }
  return value as Record<string, unknown>;
}

export function createIdleAnimationCss(input: unknown): string {
  const manifest = record(input);
  const animations = record(manifest.animations);
  const idle = record(animations.idle);
  if (
    manifest.frameWidth !== 64 ||
    manifest.frameHeight !== 64 ||
    manifest.columns !== 4 ||
    manifest.rows !== 1 ||
    idle.src !== 'idle.png' ||
    idle.loop !== true ||
    !Array.isArray(idle.frames) ||
    idle.frames.length === 0
  ) {
    throw new Error('Unsupported idle sprite manifest');
  }

  const frames: IdleFrame[] = idle.frames.map((value: unknown) => {
    const frame = record(value);
    if (
      !Number.isInteger(frame.index) ||
      typeof frame.index !== 'number' ||
      frame.index < 0 ||
      frame.index >= 4 ||
      !Number.isInteger(frame.durationMs) ||
      typeof frame.durationMs !== 'number' ||
      frame.durationMs <= 0
    ) {
      throw new Error('Invalid idle frame');
    }
    return { index: frame.index, durationMs: frame.durationMs };
  });
  const totalMs = frames.reduce((sum, frame) => sum + frame.durationMs, 0);
  if (totalMs > 60_000 || frames.at(-1)?.index !== frames[0].index) {
    throw new Error('Invalid idle animation loop');
  }

  let elapsedMs = 0;
  const keyframes = frames.map((frame) => {
    const percentage = (elapsedMs / totalMs) * 100;
    elapsedMs += frame.durationMs;
    return `${percentage}% { transform: translateX(-${frame.index * 25}%); }`;
  });
  keyframes.push('100% { transform: translateX(0); }');

  return `.sprite-sheet { animation: idle ${totalMs}ms steps(1, end) infinite; }\n@keyframes idle { ${keyframes.join(' ')} }`;
}

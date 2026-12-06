const states = ['idle', 'working', 'happy', 'error', 'sleeping'] as const;
type SpriteState = (typeof states)[number];
type Frame = { index: number; durationMs: number };
export type SpriteAnimation = {
  src: string;
  loop: boolean;
  frames: Frame[];
  totalMs: number;
};
export type SpriteManifest = {
  animations: Record<SpriteState, SpriteAnimation>;
};

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Invalid sprite manifest');
  }
  return value as Record<string, unknown>;
}

export function parseSpriteManifest(input: unknown): SpriteManifest {
  const manifest = record(input);
  if (
    manifest.frameWidth !== 64 ||
    manifest.frameHeight !== 64 ||
    manifest.columns !== 4 ||
    manifest.rows !== 1
  ) {
    throw new Error('Unsupported sprite dimensions');
  }
  const source = record(manifest.animations);
  const animations = {} as Record<SpriteState, SpriteAnimation>;
  for (const state of states) {
    const value = record(source[state]);
    if (
      value.src !== `${state}.png` ||
      typeof value.loop !== 'boolean' ||
      !Array.isArray(value.frames) ||
      value.frames.length === 0 ||
      value.frames.length > 32
    ) {
      throw new Error(`Invalid ${state} animation`);
    }
    const frames: Frame[] = value.frames.map((entry: unknown) => {
      const frame = record(entry);
      if (
        typeof frame.index !== 'number' ||
        !Number.isInteger(frame.index) ||
        frame.index < 0 ||
        frame.index >= 4 ||
        typeof frame.durationMs !== 'number' ||
        !Number.isInteger(frame.durationMs) ||
        frame.durationMs <= 0
      ) {
        throw new Error(`Invalid ${state} frame`);
      }
      return { index: frame.index, durationMs: frame.durationMs };
    });
    const totalMs = frames.reduce((sum, frame) => sum + frame.durationMs, 0);
    if (totalMs > 60_000) throw new Error(`Invalid ${state} duration`);
    animations[state] = { src: value.src, loop: value.loop, frames, totalMs };
  }
  if (
    !animations.idle.loop ||
    !animations.working.loop ||
    !animations.sleeping.loop ||
    animations.happy.loop ||
    animations.error.loop
  )
    throw new Error('Invalid animation loop mode');
  return { animations };
}

export function createAnimationCss(input: unknown): string {
  const { animations } = parseSpriteManifest(input);
  const keyframes = states
    .map((state) => {
      const animation = animations[state];
      let elapsed = 0;
      const frames = animation.frames.map((frame) => {
        const percent = (elapsed / animation.totalMs) * 100;
        elapsed += frame.durationMs;
        return `${percent}% { transform: translateX(-${frame.index * 25}%); }`;
      });
      const final = animation.loop
        ? animation.frames[0].index
        : animation.frames.at(-1)!.index;
      frames.push(`100% { transform: translateX(-${final * 25}%); }`);
      return `.sprite-sheet[data-state="${state.toUpperCase()}"] { animation: ${state} ${animation.totalMs}ms steps(1, end) ${animation.loop ? 'infinite' : '1 forwards'}; }\n@keyframes ${state} { ${frames.join(' ')} }`;
    })
    .join('\n');
  const reducedMotion = states
    .map(
      (state) =>
        `.sprite-sheet[data-state="${state.toUpperCase()}"] { transform: translateX(-${animations[state].frames[0].index * 25}%) !important; }`,
    )
    .join(' ');
  const interaction = animations.happy;
  const staticInteraction = `.sprite-sheet[data-state="INTERACTING"] { transform: translateX(-${interaction.frames[0].index * 25}%) !important; }`;
  const staticDisabled = states
    .map(
      (state) =>
        `.room[data-animation-enabled="false"] .sprite-sheet[data-state="${state.toUpperCase()}"] { transform: translateX(-${animations[state].frames[0].index * 25}%) !important; }`,
    )
    .join('\n');
  return `${keyframes}\n.sprite-sheet[data-state="INTERACTING"] { animation: happy ${interaction.totalMs}ms steps(1, end) 1 forwards; }\n@media (prefers-reduced-motion: reduce) { ${reducedMotion} ${staticInteraction} }\n.room[data-animation-enabled="false"] .sprite-sheet { animation: none !important; }\n${staticDisabled}\n.room[data-animation-enabled="false"] ${staticInteraction}`;
}

export function createIdleAnimationCss(input: unknown): string {
  return createAnimationCss(input);
}

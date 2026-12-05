import data from '../../assets/dialogues/ja.json';

export type DialogueCategory = keyof typeof data;
export const dialogueCategories = Object.keys(data) as DialogueCategory[];
export const dialogues: Record<DialogueCategory, readonly string[]> = data;

export function isDialogueCategory(value: unknown): value is DialogueCategory {
  return typeof value === 'string' && Object.hasOwn(data, value);
}

export class DialogueSelector {
  private readonly recent: string[] = [];

  constructor(
    private readonly random: () => number = Math.random,
    private readonly source: Record<string, readonly string[]> = dialogues,
  ) {}

  select(category: string): string | undefined {
    const candidates = this.source[category] ?? this.source.IDLE ?? [];
    if (candidates.length === 0) return undefined;
    const fresh = candidates.filter((text) => !this.recent.includes(text));
    const pool = fresh.length
      ? fresh
      : candidates.filter((text) => text !== this.recent.at(-1));
    const choices = pool.length ? pool : candidates;
    const index = Math.min(
      choices.length - 1,
      Math.max(0, Math.floor(this.random() * choices.length)),
    );
    const selected = choices[index];
    this.recent.push(selected);
    if (this.recent.length > 3) this.recent.shift();
    return selected;
  }
}

// TypeScript: semantic tokens should distinguish types, parameters, properties, and readonly values.
interface ThemeItem {
  readonly label: string;
  count: number;
}

type ThemeStatus = 'ready' | 'waiting';
const DEFAULT_COUNT = 3;

class PalettePreview implements ThemeItem {
  readonly label = 'Zunda Dark';
  count = DEFAULT_COUNT;

  describe(status: ThemeStatus, bonus: number): string {
    const total = this.count + bonus;
    return `${this.label}: ${status} (${total})`;
  }
}

function chooseItem(item: ThemeItem | null): string {
  return item?.label ?? 'No item';
}

const preview = new PalettePreview();
const isReady = preview.count > 0 && chooseItem(preview) !== '';

import type { CharacterState } from './character-state';
import { BreakReminder } from './break-reminder';
import { DialogueSelector, type DialogueCategory } from './dialogue';
import type { DialogueFrequency } from '../config/settings';

export const dialogueTimings = {
  displayMs: 4_000,
  idleMinMs: 60_000,
  idleRangeMs: 60_000,
  workingMinMs: 90_000,
  workingRangeMs: 90_000,
  saveCooldownMs: 30_000,
  interactionCooldownMs: 1_500,
  regularCooldownMs: 15_000,
  rareCooldownMs: 15 * 60_000,
  rareChance: 0.03,
} as const;

export const frequencyTimings = {
  quiet: {
    idleMinMs: 180_000,
    idleRangeMs: 120_000,
    workingMinMs: 300_000,
    workingRangeMs: 180_000,
    saveCooldownMs: 60_000,
    regularCooldownMs: 30_000,
  },
  normal: {
    idleMinMs: 60_000,
    idleRangeMs: 60_000,
    workingMinMs: 90_000,
    workingRangeMs: 90_000,
    saveCooldownMs: 30_000,
    regularCooldownMs: 15_000,
  },
  chatty: {
    idleMinMs: 30_000,
    idleRangeMs: 30_000,
    workingMinMs: 45_000,
    workingRangeMs: 45_000,
    saveCooldownMs: 15_000,
    regularCooldownMs: 8_000,
  },
} as const;

const priority: Record<DialogueCategory, number> = {
  ERROR: 9,
  HAPPY_SUCCESS: 8,
  INTERACTING: 7,
  WAKE_UP: 7,
  HAPPY_SAVE: 6,
  MORNING: 5,
  DAYTIME: 5,
  EVENING: 5,
  NIGHT: 5,
  BREAK: 4,
  IDLE: 1,
  WORKING: 1,
  SLEEPING: 1,
  RARE: 1,
};

export class DialogueController {
  private active = false;
  private state: CharacterState = 'IDLE';
  private current: string | null = null;
  private currentPriority = 0;
  private lastRegular = -Infinity;
  private lastSave = -Infinity;
  private lastInteraction = -Infinity;
  private lastRare = -Infinity;
  private lastWasRare = false;
  private previewActive = false;
  private readonly lastHigh = new Map<DialogueCategory, number>();
  private speechTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly breaks = new BreakReminder();
  private frequency: DialogueFrequency = 'normal';
  private rareEnabled = true;
  private breakEnabled = true;
  private breakIntervalMinutes = 30;

  configure(
    frequency: DialogueFrequency,
    rareEnabled: boolean,
    breakEnabled: boolean,
    breakIntervalMinutes: number,
  ): void {
    const changed = this.frequency !== frequency;
    this.frequency = frequency;
    this.rareEnabled = rareEnabled;
    if (this.breakIntervalMinutes !== breakIntervalMinutes) this.breaks.reset();
    this.breakIntervalMinutes = breakIntervalMinutes;
    this.breakEnabled = breakEnabled;
    this.breaks.setIntervalMinutes(breakIntervalMinutes);
    if (!breakEnabled) this.breaks.reset();
    if (changed && this.active) this.scheduleRegular();
  }

  constructor(
    private readonly onChange: (text: string | null) => void,
    private readonly selector = new DialogueSelector(),
    private readonly random: () => number = Math.random,
  ) {}

  start(): void {
    if (this.active) return;
    this.active = true;
    this.state = 'IDLE';
    this.scheduleRegular();
  }

  stop(): void {
    this.active = false;
    this.clearTimers();
    this.breaks.reset();
    this.current = null;
    this.currentPriority = 0;
    this.previewActive = false;
  }

  setState(state: CharacterState): void {
    if (!this.active || state === this.state) return;
    this.state = state;
    if (state === 'SLEEPING' || state === 'ERROR' || state === 'HAPPY')
      this.hide();
    this.scheduleRegular();
  }

  activity(now = Date.now()): void {
    if (!this.active) return;
    if (!this.breakEnabled) return;
    this.breaks.activity(now);
    if (
      (this.state === 'IDLE' || this.state === 'WORKING') &&
      this.currentPriority <= priority.BREAK &&
      this.breaks.shouldSuggest(now)
    )
      this.speak('BREAK', now);
  }

  speak(category: DialogueCategory, now = Date.now()): boolean {
    if (!this.active || this.previewActive) return false;
    if (category === 'RARE' && !this.rareEnabled) return false;
    if (category === 'BREAK' && !this.breakEnabled) return false;
    if (
      (category === 'IDLE' && this.state !== 'IDLE') ||
      (category === 'WORKING' && this.state !== 'WORKING')
    )
      return false;
    if (
      (category === 'RARE' || category === 'BREAK') &&
      this.state !== 'IDLE' &&
      this.state !== 'WORKING'
    )
      return false;
    if (
      (category === 'ERROR' || category === 'HAPPY_SUCCESS') &&
      now - (this.lastHigh.get(category) ?? -Infinity) < 5_000
    )
      return false;
    if (
      category === 'HAPPY_SAVE' &&
      now - this.lastSave < frequencyTimings[this.frequency].saveCooldownMs
    )
      return false;
    if (
      (category === 'INTERACTING' || category === 'WAKE_UP') &&
      now - this.lastInteraction < dialogueTimings.interactionCooldownMs
    )
      return false;
    if (priority[category] < this.currentPriority) return false;
    if (
      priority[category] === 1 &&
      now - this.lastRegular <
        frequencyTimings[this.frequency].regularCooldownMs
    )
      return false;
    const text = this.selector.select(category);
    if (!text) return false;
    if (category === 'HAPPY_SAVE') this.lastSave = now;
    if (category === 'ERROR' || category === 'HAPPY_SUCCESS')
      this.lastHigh.set(category, now);
    if (category === 'INTERACTING' || category === 'WAKE_UP')
      this.lastInteraction = now;
    if (priority[category] === 1) this.lastRegular = now;
    this.current = text;
    this.currentPriority = priority[category];
    this.onChange(text);
    if (this.hideTimer !== undefined) clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.hide(), dialogueTimings.displayMs);
    return true;
  }

  preview(category: DialogueCategory): void {
    if (!this.active) return;
    const text = this.selector.select(category);
    if (!text) return;
    this.previewActive = true;
    this.current = text;
    this.currentPriority = 100;
    this.onChange(text);
    if (this.hideTimer !== undefined) clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.hide(), dialogueTimings.displayMs);
  }

  resetPreview(): void {
    this.previewActive = false;
    this.hide();
  }

  dismiss(): void {
    this.hide();
  }

  private hide(): void {
    if (this.hideTimer !== undefined) clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
    if (this.current === null) return;
    this.current = null;
    this.currentPriority = 0;
    this.onChange(null);
  }

  private scheduleRegular(): void {
    if (this.speechTimer !== undefined) clearTimeout(this.speechTimer);
    this.speechTimer = undefined;
    if (!this.active || (this.state !== 'IDLE' && this.state !== 'WORKING'))
      return;
    const timings = frequencyTimings[this.frequency];
    const delay =
      this.state === 'IDLE'
        ? timings.idleMinMs + this.random() * timings.idleRangeMs
        : timings.workingMinMs + this.random() * timings.workingRangeMs;
    this.speechTimer = setTimeout(() => {
      this.speechTimer = undefined;
      const now = Date.now();
      if (this.previewActive || this.currentPriority > priority.BREAK) {
        this.scheduleRegular();
        return;
      }
      if (this.breakEnabled && this.breaks.shouldSuggest(now))
        this.speak('BREAK', now);
      else {
        const rare =
          this.rareEnabled &&
          !this.lastWasRare &&
          now - this.lastRare >= dialogueTimings.rareCooldownMs &&
          this.random() < dialogueTimings.rareChance;
        this.lastWasRare = rare;
        if (rare) this.lastRare = now;
        this.speak(
          rare ? 'RARE' : this.state === 'WORKING' ? 'WORKING' : 'IDLE',
          now,
        );
      }
      this.scheduleRegular();
    }, delay);
  }

  private clearTimers(): void {
    if (this.speechTimer !== undefined) clearTimeout(this.speechTimer);
    if (this.hideTimer !== undefined) clearTimeout(this.hideTimer);
    this.speechTimer = undefined;
    this.hideTimer = undefined;
  }
}

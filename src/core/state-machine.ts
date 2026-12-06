import {
  type BaseState,
  type CharacterState,
  type ReactionState,
  timings,
} from './character-state';
import { IdleDetector } from './idle-detector';

export class CharacterStateMachine {
  private base: BaseState = 'IDLE';
  private reaction: ReactionState | undefined;
  private reactionTimer: ReturnType<typeof setTimeout> | undefined;
  private editTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly idle = new IdleDetector(() => this.sleep());
  private current: CharacterState = 'IDLE';
  private active = false;
  private sleepMinutes = 10;
  private lastInteraction = -Infinity;

  constructor(private readonly onChange: (state: CharacterState) => void) {}

  get state(): CharacterState {
    return this.current;
  }

  setSleepAfterMinutes(minutes: number): void {
    const previous = this.sleepMinutes;
    this.sleepMinutes = minutes;
    this.idle.setDuration(minutes);
    if (minutes === 0 && this.base === 'SLEEPING') {
      this.base = 'IDLE';
      this.emit();
    }
    if (
      this.active &&
      previous === 0 &&
      minutes > 0 &&
      this.base !== 'SLEEPING'
    )
      this.idle.reset();
  }

  start(): void {
    if (this.active) return;
    this.active = true;
    this.base = 'IDLE';
    this.reaction = undefined;
    this.lastInteraction = -Infinity;
    this.emit();
    this.idle.reset();
  }

  stop(): void {
    this.active = false;
    this.idle.stop();
    if (this.editTimer !== undefined) clearTimeout(this.editTimer);
    if (this.reactionTimer !== undefined) clearTimeout(this.reactionTimer);
    this.editTimer = undefined;
    this.reactionTimer = undefined;
    this.base = 'IDLE';
    this.reaction = undefined;
    this.current = 'IDLE';
  }

  edit(): void {
    if (!this.active) return;
    this.base = 'WORKING';
    this.idle.reset();
    if (this.editTimer !== undefined) clearTimeout(this.editTimer);
    this.editTimer = setTimeout(() => {
      this.editTimer = undefined;
      this.base = 'IDLE';
      this.emit();
    }, timings.editStopMs);
    this.emit();
  }

  activity(): void {
    if (!this.active) return;
    if (this.base === 'SLEEPING') {
      this.base = 'IDLE';
      this.emit();
    }
    this.idle.reset();
  }

  interact(now = Date.now()): 'INTERACTING' | 'WAKE_UP' | undefined {
    if (
      !this.active ||
      this.reaction === 'ERROR' ||
      this.reaction === 'HAPPY' ||
      this.reaction === 'INTERACTING' ||
      now - this.lastInteraction < timings.interactionCooldownMs
    )
      return undefined;
    this.lastInteraction = now;
    const woke = this.base === 'SLEEPING';
    this.activity();
    this.react('INTERACTING', timings.interactionMs);
    return woke ? 'WAKE_UP' : 'INTERACTING';
  }

  react(state: ReactionState, durationMs: number): void {
    if (
      !this.active ||
      (this.reaction === 'ERROR' && state !== 'ERROR') ||
      (this.reaction === 'HAPPY' && state === 'INTERACTING')
    )
      return;
    if (this.reaction === state) return;
    if (this.reactionTimer !== undefined) clearTimeout(this.reactionTimer);
    this.reaction = state;
    this.emit();
    this.reactionTimer = setTimeout(() => {
      this.reactionTimer = undefined;
      this.reaction = undefined;
      this.emit();
    }, durationMs);
  }

  private sleep(): void {
    if (!this.active) return;
    if (this.editTimer !== undefined) clearTimeout(this.editTimer);
    this.editTimer = undefined;
    this.base = 'SLEEPING';
    this.emit();
  }

  private emit(): void {
    const next = this.reaction ?? this.base;
    if (next === this.current) return;
    this.current = next;
    this.onChange(next);
  }
}

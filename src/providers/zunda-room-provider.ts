import { randomBytes } from 'node:crypto';
import * as vscode from 'vscode';
import { type CharacterState, isCharacterState } from '../core/character-state';
import { DialogueController } from '../core/dialogue-controller';
import { type DialogueCategory } from '../core/dialogue';
import { CharacterStateMachine } from '../core/state-machine';
import {
  nextTimeBoundaryMs,
  timeOfDay,
  type TimeOfDay,
} from '../core/time-of-day';
import { VscodeEventSession } from '../core/vscode-events';
import { isWebviewMessage } from '../shared/messages';
import { defaults, type ZundaSettings } from '../config/settings';

export type SpriteState = Exclude<CharacterState, 'INTERACTING'>;
const spriteStates: SpriteState[] = [
  'IDLE',
  'WORKING',
  'HAPPY',
  'ERROR',
  'SLEEPING',
];

function escapeAttribute(value: string): string {
  return value.replace(/[&"<>]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '"': '&quot;',
      '<': '&lt;',
      '>': '&gt;',
    };
    return entities[character]!;
  });
}

export function createRoomHtml(
  styleUri: string,
  scriptUri: string,
  sprites: Record<SpriteState, string>,
  cspSource: string,
  nonce: string,
  settings: ZundaSettings = defaults,
): string {
  const csp = [
    "default-src 'none'",
    `img-src ${escapeAttribute(cspSource)}`,
    `style-src ${escapeAttribute(cspSource)}`,
    `script-src 'nonce-${escapeAttribute(nonce)}'`,
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  const spriteSources = spriteStates
    .map(
      (state) =>
        `data-src-${state.toLowerCase()}="${escapeAttribute(sprites[state])}"`,
    )
    .join(' ');
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="${csp}">
    <link rel="stylesheet" href="${escapeAttribute(styleUri)}">
    <script nonce="${escapeAttribute(nonce)}" src="${escapeAttribute(scriptUri)}" defer></script>
  </head>
  <body>
    <div class="room" data-time-of-day="DAYTIME" data-animation-enabled="${settings.animationEnabled}" data-sprite-size="${settings.spriteSize}">
      <div class="wall"></div>
      <div class="floor"></div>
      <div class="speech-area"><div class="speech-bubble"><span class="speech-text"></span></div></div>
      <div class="stage">
        <button class="character-button" type="button" aria-label="ずんだもんに話しかける" ${settings.interactionEnabled ? '' : 'disabled tabindex="-1" aria-hidden="true"'}><span class="sprite-window"><img class="sprite-sheet" src="${escapeAttribute(sprites.IDLE)}" ${spriteSources} data-state="IDLE" alt=""></span></button>
      </div>
    </div>
  </body>
</html>`;
}

export class ZundaRoomProvider
  implements vscode.WebviewViewProvider, vscode.Disposable
{
  private view: vscode.WebviewView | undefined;
  private readonly listeners: vscode.Disposable[] = [];
  private readonly machine = new CharacterStateMachine((state) =>
    this.sendState(state),
  );
  private readonly dialogue = new DialogueController((text) =>
    this.postDialogue(text),
  );
  private readonly events = new VscodeEventSession(this.machine, {
    activity: () => this.dialogue.activity(),
    reaction: (category) => this.dialogue.speak(category),
  });
  private previewState: CharacterState | undefined;
  private previewTime: TimeOfDay | undefined;
  private previewDialogueActive = false;
  private greeted = false;
  private timeTimer: ReturnType<typeof setTimeout> | undefined;
  private currentTime: TimeOfDay = timeOfDay(new Date());
  private ready = false;
  private sequence = 0;
  private lastSent: CharacterState | undefined;
  private lastDialogue: string | null = null;
  private lastTime: TimeOfDay | undefined;
  private lastAppearance: string | undefined;
  private settings: ZundaSettings = defaults;

  updateSettings(settings: ZundaSettings): void {
    const previous = this.settings;
    this.settings = settings;
    if (previous.sleepAfterMinutes !== settings.sleepAfterMinutes)
      this.machine.setSleepAfterMinutes(settings.sleepAfterMinutes);
    this.dialogue.configure(
      settings.dialogueFrequency,
      settings.rareEnabled,
      settings.breakReminderEnabled && settings.dialogueEnabled,
      settings.breakIntervalMinutes,
    );
    if (!settings.characterEnabled) {
      this.suspend();
      this.previewState = undefined;
      this.previewTime = undefined;
      this.previewDialogueActive = false;
      this.ready = false;
      this.lastDialogue = null;
      this.lastAppearance = undefined;
      if (this.view) this.view.webview.html = '';
      return;
    }
    if (!this.view?.visible) return;
    if (!previous.characterEnabled) {
      this.updateVisibility(this.view);
      return;
    }
    const previousActivity =
      previous.sleepAfterMinutes > 0 ||
      (previous.breakReminderEnabled && previous.dialogueEnabled);
    const nextActivity =
      settings.sleepAfterMinutes > 0 ||
      (settings.breakReminderEnabled && settings.dialogueEnabled);
    if (
      previous.reactionsEnabled !== settings.reactionsEnabled ||
      (previousActivity !== nextActivity && !settings.reactionsEnabled)
    ) {
      this.events.dispose();
      if (!settings.reactionsEnabled) this.dialogue.dismiss();
      this.events.start(settings);
      this.dialogue.setState(this.machine.state);
      this.postState(this.machine.state);
    }
    if (settings.dialogueEnabled && !previous.dialogueEnabled)
      this.dialogue.start();
    if (!settings.dialogueEnabled && previous.dialogueEnabled) {
      this.dialogue.stop();
      this.postDialogue(null);
    }
    if (previous.timeOfDayEnabled !== settings.timeOfDayEnabled) {
      if (settings.timeOfDayEnabled) {
        this.currentTime = timeOfDay(new Date());
        this.postTime(this.currentTime);
        this.scheduleTimeUpdate();
      } else {
        this.stopTimeTimer();
        this.postTime('DAYTIME');
      }
    }
    this.postAppearance();
  }

  constructor(
    private readonly stylesheet: vscode.Uri,
    private readonly script: vscode.Uri,
    private readonly sprites: Record<SpriteState, vscode.Uri>,
    private readonly localRoots: readonly vscode.Uri[],
  ) {}

  resolveWebviewView(view: vscode.WebviewView): void {
    this.clearView();
    this.view = view;
    view.webview.options = {
      enableScripts: true,
      enableCommandUris: false,
      localResourceRoots: this.localRoots,
    };
    this.listeners.push(
      view.onDidChangeVisibility(() => this.updateVisibility(view)),
      view.onDidDispose(() => {
        if (this.view === view) this.clearView();
      }),
      view.webview.onDidReceiveMessage((message: unknown) => {
        if (
          this.view !== view ||
          !view.visible ||
          !this.settings.characterEnabled ||
          !isWebviewMessage(message)
        )
          return;
        if (message.type === 'characterClicked') {
          if (
            !this.settings.interactionEnabled ||
            !this.settings.characterEnabled
          )
            return;
          if (!this.ready || this.isPreviewing()) return;
          const category = this.machine.interact();
          if (category) this.dialogue.speak(category);
          return;
        }
        if (this.ready) return;
        this.ready = true;
        this.lastSent = undefined;
        this.lastTime = undefined;
        this.postState(this.previewState ?? this.machine.state);
        this.postTime(
          this.previewTime ??
            (this.settings.timeOfDayEnabled ? this.currentTime : 'DAYTIME'),
        );
        this.postAppearance();
        this.postDialogue(
          this.previewDialogueActive ? this.lastDialogue : null,
        );
        if (
          !this.greeted &&
          this.settings.dialogueEnabled &&
          this.settings.timeOfDayEnabled
        ) {
          this.greeted = true;
          this.dialogue.speak(this.currentTime);
        }
      }),
    );
    this.updateVisibility(view);
  }

  isVisible(): boolean {
    return this.settings.characterEnabled && (this.view?.visible ?? false);
  }

  preview(value: CharacterState | undefined): void {
    if (!this.isVisible()) return;
    if (value !== undefined && !isCharacterState(value)) return;
    this.previewState = value;
    this.postState(value ?? this.machine.state);
  }

  previewSpeech(category: DialogueCategory): void {
    if (!this.isVisible()) return;
    this.previewDialogueActive = true;
    this.dialogue.preview(category);
  }

  previewAtmosphere(value: TimeOfDay): void {
    if (!this.isVisible()) return;
    this.previewTime = value;
    this.postTime(value);
  }

  resetPreview(): void {
    this.previewState = undefined;
    this.previewTime = undefined;
    this.previewDialogueActive = false;
    this.dialogue.resetPreview();
    this.postState(this.machine.state);
    this.postTime(this.currentTime);
    this.postDialogue(null);
  }

  dispose(): void {
    this.clearView();
  }

  private clearView(): void {
    this.suspend();
    for (const listener of this.listeners.splice(0)) listener.dispose();
    this.view = undefined;
    this.ready = false;
    this.lastSent = undefined;
    this.previewState = undefined;
    this.previewTime = undefined;
    this.previewDialogueActive = false;
    this.lastDialogue = null;
    this.lastTime = undefined;
    this.lastAppearance = undefined;
  }

  private updateVisibility(view: vscode.WebviewView): void {
    if (this.view !== view) return;
    if (!view.visible || !this.settings.characterEnabled) {
      this.suspend();
      this.previewState = undefined;
      this.previewTime = undefined;
      this.previewDialogueActive = false;
      this.ready = false;
      this.lastSent = undefined;
      this.lastDialogue = null;
      this.lastTime = undefined;
      this.lastAppearance = undefined;
      view.webview.html = '';
      return;
    }
    this.ready = false;
    this.lastSent = undefined;
    this.lastTime = undefined;
    this.lastAppearance = undefined;
    this.currentTime = timeOfDay(new Date());
    const sprites = Object.fromEntries(
      spriteStates.map((state) => [
        state,
        view.webview.asWebviewUri(this.sprites[state]).toString(),
      ]),
    ) as Record<SpriteState, string>;
    const nonce = randomBytes(16).toString('base64');
    view.webview.html = createRoomHtml(
      view.webview.asWebviewUri(this.stylesheet).toString(),
      view.webview.asWebviewUri(this.script).toString(),
      sprites,
      view.webview.cspSource,
      nonce,
      this.settings,
    );
    if (this.settings.dialogueEnabled) this.dialogue.start();
    this.machine.setSleepAfterMinutes(this.settings.sleepAfterMinutes);
    this.events.start(this.settings);
    this.scheduleTimeUpdate();
  }

  private sendState(state: CharacterState): void {
    this.dialogue.setState(state);
    if (this.previewState) return;
    this.postState(state);
  }

  private postState(state: CharacterState): void {
    if (!this.ready || !this.view?.visible || this.lastSent === state) return;
    this.lastSent = state;
    void this.view.webview.postMessage({
      type: 'stateChanged',
      state,
      sequence: ++this.sequence,
    });
  }

  private postDialogue(text: string | null): void {
    if (!this.ready || !this.view?.visible) return;
    if (this.lastDialogue === text) return;
    this.lastDialogue = text;
    void this.view.webview.postMessage({
      type: 'dialogueChanged',
      text,
      sequence: ++this.sequence,
    });
  }

  private postTime(value: TimeOfDay): void {
    if (!this.ready || !this.view?.visible || this.lastTime === value) return;
    this.lastTime = value;
    void this.view.webview.postMessage({
      type: 'timeOfDayChanged',
      timeOfDay: value,
      sequence: ++this.sequence,
    });
  }

  private scheduleTimeUpdate(): void {
    this.stopTimeTimer();
    if (!this.view?.visible || !this.settings.timeOfDayEnabled) return;
    const now = new Date();
    this.timeTimer = setTimeout(() => {
      this.timeTimer = undefined;
      this.currentTime = timeOfDay(new Date());
      if (!this.previewTime) this.postTime(this.currentTime);
      this.scheduleTimeUpdate();
    }, nextTimeBoundaryMs(now));
  }

  private stopTimeTimer(): void {
    if (this.timeTimer !== undefined) clearTimeout(this.timeTimer);
    this.timeTimer = undefined;
  }

  private isPreviewing(): boolean {
    return (
      this.previewState !== undefined ||
      this.previewTime !== undefined ||
      this.previewDialogueActive
    );
  }

  private postAppearance(): void {
    if (!this.ready || !this.view?.visible) return;
    const signature = `${this.settings.animationEnabled}:${this.settings.interactionEnabled}:${this.settings.spriteSize}`;
    if (this.lastAppearance === signature) return;
    this.lastAppearance = signature;
    void this.view.webview.postMessage({
      type: 'appearanceChanged',
      animationEnabled: this.settings.animationEnabled,
      interactionEnabled: this.settings.interactionEnabled,
      spriteSize: this.settings.spriteSize,
      sequence: ++this.sequence,
    });
  }

  private suspend(): void {
    this.events.dispose();
    this.dialogue.stop();
    this.stopTimeTimer();
  }
}

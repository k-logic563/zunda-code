import { randomBytes } from 'node:crypto';
import * as vscode from 'vscode';
import { type CharacterState, isCharacterState } from '../core/character-state';
import { CharacterStateMachine } from '../core/state-machine';
import { VscodeEventSession } from '../core/vscode-events';
import { isWebviewMessage } from '../shared/messages';

const spriteStates: CharacterState[] = [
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
  sprites: Record<CharacterState, string>,
  cspSource: string,
  nonce: string,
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
    <div class="room" aria-hidden="true">
      <div class="wall"></div>
      <div class="floor"></div>
      <div class="stage">
        <div class="sprite-window"><img class="sprite-sheet" src="${escapeAttribute(sprites.IDLE)}" ${spriteSources} data-state="IDLE" alt=""></div>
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
  private readonly events = new VscodeEventSession(this.machine);
  private previewState: CharacterState | undefined;
  private ready = false;
  private sequence = 0;
  private lastSent: CharacterState | undefined;

  constructor(
    private readonly stylesheet: vscode.Uri,
    private readonly script: vscode.Uri,
    private readonly sprites: Record<CharacterState, vscode.Uri>,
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
        if (this.view !== view || !view.visible || !isWebviewMessage(message))
          return;
        this.ready = true;
        this.lastSent = undefined;
        this.postState(this.previewState ?? this.machine.state);
      }),
    );
    this.updateVisibility(view);
  }

  isVisible(): boolean {
    return this.view?.visible ?? false;
  }

  preview(value: CharacterState | undefined): void {
    if (!this.isVisible()) return;
    if (value !== undefined && !isCharacterState(value)) return;
    this.previewState = value;
    this.postState(value ?? this.machine.state);
  }

  dispose(): void {
    this.clearView();
  }

  private clearView(): void {
    this.events.dispose();
    for (const listener of this.listeners.splice(0)) listener.dispose();
    this.view = undefined;
    this.ready = false;
    this.lastSent = undefined;
    this.previewState = undefined;
  }

  private updateVisibility(view: vscode.WebviewView): void {
    if (this.view !== view) return;
    if (!view.visible) {
      this.events.dispose();
      this.previewState = undefined;
      this.ready = false;
      this.lastSent = undefined;
      view.webview.html = '';
      return;
    }
    this.ready = false;
    this.lastSent = undefined;
    const sprites = Object.fromEntries(
      spriteStates.map((state) => [
        state,
        view.webview.asWebviewUri(this.sprites[state]).toString(),
      ]),
    ) as Record<CharacterState, string>;
    const nonce = randomBytes(16).toString('base64');
    view.webview.html = createRoomHtml(
      view.webview.asWebviewUri(this.stylesheet).toString(),
      view.webview.asWebviewUri(this.script).toString(),
      sprites,
      view.webview.cspSource,
      nonce,
    );
    this.events.start();
  }

  private sendState(state: CharacterState): void {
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
}

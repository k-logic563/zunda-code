import type * as vscode from 'vscode';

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
  spriteUri: string,
  cspSource: string,
): string {
  const csp = [
    "default-src 'none'",
    `img-src ${escapeAttribute(cspSource)}`,
    `style-src ${escapeAttribute(cspSource)}`,
    "script-src 'none'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="${csp}">
    <link rel="stylesheet" href="${escapeAttribute(styleUri)}">
  </head>
  <body>
    <div class="room" aria-hidden="true">
      <div class="wall"></div>
      <div class="floor"></div>
      <div class="stage">
        <div class="shadow"></div>
        <div class="sprite-window"><img class="sprite-sheet" src="${escapeAttribute(spriteUri)}" alt=""></div>
      </div>
    </div>
  </body>
</html>`;
}

export class ZundaRoomProvider
  implements vscode.WebviewViewProvider, vscode.Disposable
{
  private view: vscode.WebviewView | undefined;
  private visibilityListener: vscode.Disposable | undefined;
  private disposeListener: vscode.Disposable | undefined;

  constructor(
    private readonly stylesheet: vscode.Uri,
    private readonly sprite: vscode.Uri,
    private readonly localRoots: readonly vscode.Uri[],
  ) {}

  resolveWebviewView(view: vscode.WebviewView): void {
    this.dispose();
    this.view = view;
    view.webview.options = {
      enableScripts: false,
      enableCommandUris: false,
      localResourceRoots: this.localRoots,
    };
    this.visibilityListener = view.onDidChangeVisibility(() =>
      this.updateVisibility(view),
    );
    this.disposeListener = view.onDidDispose(() => {
      if (this.view === view) this.dispose();
    });
    this.updateVisibility(view);
  }

  dispose(): void {
    this.visibilityListener?.dispose();
    this.disposeListener?.dispose();
    this.visibilityListener = undefined;
    this.disposeListener = undefined;
    this.view = undefined;
  }

  private updateVisibility(view: vscode.WebviewView): void {
    if (this.view !== view) return;
    view.webview.html = view.visible
      ? createRoomHtml(
          view.webview.asWebviewUri(this.stylesheet).toString(),
          view.webview.asWebviewUri(this.sprite).toString(),
          view.webview.cspSource,
        )
      : '';
  }
}

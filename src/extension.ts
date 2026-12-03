import * as vscode from 'vscode';
import { ZundaRoomProvider } from './providers/zunda-room-provider';

export function activate(context: vscode.ExtensionContext): void {
  const styleRoot = vscode.Uri.joinPath(
    context.extensionUri,
    'dist',
    'webview',
  );
  const spriteRoot = vscode.Uri.joinPath(
    context.extensionUri,
    'assets',
    'sprites',
  );
  const provider = new ZundaRoomProvider(
    vscode.Uri.joinPath(styleRoot, 'style.css'),
    vscode.Uri.joinPath(spriteRoot, 'zundamon', 'idle.png'),
    [styleRoot, spriteRoot],
  );

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('zundaCode.room', provider, {
      webviewOptions: { retainContextWhenHidden: false },
    }),
    provider,
  );
}

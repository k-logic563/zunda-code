import * as vscode from 'vscode';
import {
  type CharacterState,
  characterStates,
  isCharacterState,
} from './core/character-state';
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
    'zundamon',
  );
  const sprites = Object.fromEntries(
    characterStates.map((state) => [
      state,
      vscode.Uri.joinPath(spriteRoot, `${state.toLowerCase()}.png`),
    ]),
  ) as Record<CharacterState, vscode.Uri>;
  const provider = new ZundaRoomProvider(
    vscode.Uri.joinPath(styleRoot, 'style.css'),
    vscode.Uri.joinPath(styleRoot, 'main.js'),
    sprites,
    [styleRoot, spriteRoot],
  );
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('zundaCode.room', provider, {
      webviewOptions: { retainContextWhenHidden: false },
    }),
    provider,
  );

  if (context.extensionMode === vscode.ExtensionMode.Development) {
    void vscode.commands.executeCommand(
      'setContext',
      'zundaCode.development',
      true,
    );
    context.subscriptions.push(
      vscode.commands.registerCommand(
        'zundaCode.previewCharacterState',
        async () => {
          if (!provider.isVisible()) return;
          const selected = await vscode.window.showQuickPick(
            [...characterStates, 'RESET'],
            {
              placeHolder: 'Preview Zunda Room state',
            },
          );
          if (selected === 'RESET') provider.preview(undefined);
          else if (isCharacterState(selected)) provider.preview(selected);
        },
      ),
    );
  }
}

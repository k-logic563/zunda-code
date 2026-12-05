import * as vscode from 'vscode';
import { characterStates, isCharacterState } from './core/character-state';
import { dialogueCategories, isDialogueCategory } from './core/dialogue';
import { isTimeOfDay, timesOfDay } from './core/time-of-day';
import {
  type SpriteState,
  ZundaRoomProvider,
} from './providers/zunda-room-provider';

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
    (
      characterStates.filter(
        (state) => state !== 'INTERACTING',
      ) as SpriteState[]
    ).map((state) => [
      state,
      vscode.Uri.joinPath(spriteRoot, `${state.toLowerCase()}.png`),
    ]),
  ) as Record<SpriteState, vscode.Uri>;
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
            [
              ...characterStates.map((state) => `State: ${state}`),
              ...dialogueCategories.map((category) => `Dialogue: ${category}`),
              ...timesOfDay.map((time) => `Atmosphere: ${time}`),
              'RESET',
            ],
            {
              placeHolder: 'Preview Zunda Room state',
            },
          );
          if (selected === 'RESET') provider.resetPreview();
          else if (selected?.startsWith('State: ')) {
            const state = selected.slice(7);
            if (isCharacterState(state)) provider.preview(state);
          } else if (selected?.startsWith('Dialogue: ')) {
            const category = selected.slice(10);
            if (isDialogueCategory(category)) provider.previewSpeech(category);
          } else if (selected?.startsWith('Atmosphere: ')) {
            const time = selected.slice(12);
            if (isTimeOfDay(time)) provider.previewAtmosphere(time);
          }
        },
      ),
    );
  }
}

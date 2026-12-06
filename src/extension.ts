import * as vscode from 'vscode';
import { characterStates, isCharacterState } from './core/character-state';
import { dialogueCategories, isDialogueCategory } from './core/dialogue';
import { isTimeOfDay, timesOfDay } from './core/time-of-day';
import {
  type SpriteState,
  ZundaRoomProvider,
} from './providers/zunda-room-provider';
import {
  affectsZundaSettings,
  readSettings,
  settingKeys,
} from './config/settings';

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
  provider.updateSettings(readSettings());
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('zundaCode.room', provider, {
      webviewOptions: { retainContextWhenHidden: false },
    }),
    provider,
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (affectsZundaSettings(event)) provider.updateSettings(readSettings());
    }),
  );

  const configuration = () => vscode.workspace.getConfiguration('zundaCode');
  const toggle = (key: string) => async () => {
    const value = configuration().get<boolean>(key);
    if (typeof value !== 'boolean') return;
    await configuration().update(
      key,
      !value,
      vscode.ConfigurationTarget.Global,
    );
  };
  context.subscriptions.push(
    vscode.commands.registerCommand('zundaCode.openRoom', async () => {
      if (!readSettings().characterEnabled)
        await configuration().update(
          'character.enabled',
          true,
          vscode.ConfigurationTarget.Global,
        );
      await vscode.commands.executeCommand('zundaCode.room.focus');
    }),
    vscode.commands.registerCommand(
      'zundaCode.toggleCharacter',
      toggle('character.enabled'),
    ),
    vscode.commands.registerCommand(
      'zundaCode.toggleAnimation',
      toggle('animation.enabled'),
    ),
    vscode.commands.registerCommand(
      'zundaCode.toggleDialogue',
      toggle('dialogue.enabled'),
    ),
    vscode.commands.registerCommand('zundaCode.openSettings', () =>
      vscode.commands.executeCommand(
        'workbench.action.openSettings',
        'zundaCode',
      ),
    ),
    vscode.commands.registerCommand('zundaCode.resetSettings', async () => {
      const decision = await vscode.window.showWarningMessage(
        'Reset Zunda Code user settings?',
        { modal: true },
        'Reset',
      );
      if (decision !== 'Reset') return;
      const config = configuration();
      for (const key of settingKeys) {
        if (config.inspect(key)?.globalValue !== undefined)
          await config.update(
            key,
            undefined,
            vscode.ConfigurationTarget.Global,
          );
      }
    }),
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

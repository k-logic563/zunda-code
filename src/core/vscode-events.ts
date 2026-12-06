import * as vscode from 'vscode';
import { timings } from './character-state';
import { DiagnosticTracker, SaveTracker, taskReaction } from './events';
import { CharacterStateMachine } from './state-machine';
import { defaults, type ZundaSettings } from '../config/settings';

export type SessionCallbacks = {
  activity?: () => void;
  reaction?: (kind: 'HAPPY_SAVE' | 'HAPPY_SUCCESS' | 'ERROR') => void;
};

export class VscodeEventSession implements vscode.Disposable {
  private readonly listeners: vscode.Disposable[] = [];
  private diagnosticTimer: ReturnType<typeof setTimeout> | undefined;
  private active = false;
  private diagnostics = new DiagnosticTracker();
  private saves = new SaveTracker();

  constructor(
    private readonly machine: CharacterStateMachine,
    private readonly callbacks: SessionCallbacks = {},
  ) {}

  start(settings: ZundaSettings = defaults): void {
    if (this.active) return;
    this.active = true;
    this.diagnostics = new DiagnosticTracker();
    this.saves = new SaveTracker();
    this.machine.start();
    if (settings.reactionsEnabled) {
      this.resetDiagnosticBaseline();
      this.listeners.push(
        vscode.workspace.onDidChangeTextDocument((event) => {
          if (
            event.contentChanges.length === 0 ||
            event.document !== vscode.window.activeTextEditor?.document
          )
            return;
          this.machine.edit();
          this.callbacks.activity?.();
        }),
        vscode.workspace.onDidSaveTextDocument((document) => {
          if (document !== vscode.window.activeTextEditor?.document) return;
          this.machine.activity();
          this.callbacks.activity?.();
          if (this.saves.accept(Date.now())) {
            this.machine.react('HAPPY', timings.saveHappyMs);
            this.callbacks.reaction?.('HAPPY_SAVE');
          }
        }),
        vscode.languages.onDidChangeDiagnostics((event) => {
          const activeUri = vscode.window.activeTextEditor?.document.uri;
          if (
            !activeUri ||
            !event.uris.some((uri) => uri.toString() === activeUri.toString())
          )
            return;
          if (this.diagnosticTimer !== undefined)
            clearTimeout(this.diagnosticTimer);
          this.diagnosticTimer = setTimeout(() => {
            this.diagnosticTimer = undefined;
            const count = this.countActiveErrors();
            if (this.diagnostics.update(count, Date.now())) {
              this.machine.react('ERROR', timings.diagnosticReactionMs);
              this.callbacks.reaction?.('ERROR');
            }
          }, timings.diagnosticDebounceMs);
        }),
        vscode.tasks.onDidEndTaskProcess((event) => {
          const reaction = taskReaction(event.exitCode);
          if (!reaction) return;
          this.machine.activity();
          this.callbacks.activity?.();
          this.machine.react(reaction, timings.taskReactionMs);
          this.callbacks.reaction?.(
            reaction === 'HAPPY' ? 'HAPPY_SUCCESS' : 'ERROR',
          );
        }),
      );
    }
    if (
      settings.reactionsEnabled ||
      settings.sleepAfterMinutes > 0 ||
      (settings.breakReminderEnabled && settings.dialogueEnabled)
    ) {
      if (!settings.reactionsEnabled)
        this.listeners.push(
          vscode.workspace.onDidChangeTextDocument((event) => {
            if (
              event.contentChanges.length === 0 ||
              event.document !== vscode.window.activeTextEditor?.document
            )
              return;
            this.machine.activity();
            this.callbacks.activity?.();
          }),
        );
      this.listeners.push(
        vscode.window.onDidChangeActiveTextEditor(() => {
          this.cancelDiagnosticTimer();
          if (settings.reactionsEnabled) this.resetDiagnosticBaseline();
          this.machine.activity();
          this.callbacks.activity?.();
        }),
        vscode.window.onDidChangeTextEditorSelection((event) => {
          if (event.textEditor === vscode.window.activeTextEditor) {
            this.machine.activity();
            this.callbacks.activity?.();
          }
        }),
        vscode.window.onDidChangeWindowState((state) => {
          if (state.focused) {
            this.machine.activity();
            this.callbacks.activity?.();
          }
        }),
      );
    }
  }

  dispose(): void {
    this.active = false;
    this.cancelDiagnosticTimer();
    for (const listener of this.listeners.splice(0)) listener.dispose();
    this.machine.stop();
  }

  private cancelDiagnosticTimer(): void {
    if (this.diagnosticTimer !== undefined) clearTimeout(this.diagnosticTimer);
    this.diagnosticTimer = undefined;
  }

  private resetDiagnosticBaseline(): void {
    this.diagnostics.reset(this.countActiveErrors());
  }

  private countActiveErrors(): number {
    const uri = vscode.window.activeTextEditor?.document.uri;
    if (!uri) return 0;
    return vscode.languages
      .getDiagnostics(uri)
      .reduce(
        (count, item) =>
          count + Number(item.severity === vscode.DiagnosticSeverity.Error),
        0,
      );
  }
}

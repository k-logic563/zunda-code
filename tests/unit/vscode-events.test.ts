import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mock = vi.hoisted(() => {
  const listeners = new Map<string, Set<(value: unknown) => void>>();
  const event = (name: string) => (listener: (value: unknown) => void) => {
    const set = listeners.get(name) ?? new Set();
    set.add(listener);
    listeners.set(name, set);
    return { dispose: () => set.delete(listener) };
  };
  return {
    listeners,
    event,
    editor: { document: { uri: { toString: () => 'active' } } },
    errors: 0,
  };
});
vi.mock('vscode', () => ({
  window: {
    get activeTextEditor() {
      return mock.editor;
    },
    onDidChangeActiveTextEditor: mock.event('editor'),
    onDidChangeTextEditorSelection: mock.event('selection'),
    onDidChangeWindowState: mock.event('window'),
  },
  workspace: {
    onDidChangeTextDocument: mock.event('edit'),
    onDidSaveTextDocument: mock.event('save'),
  },
  languages: {
    onDidChangeDiagnostics: mock.event('diagnostics'),
    getDiagnostics: () =>
      Array.from({ length: mock.errors }, () => ({ severity: 0 })),
  },
  tasks: { onDidEndTaskProcess: mock.event('task') },
  DiagnosticSeverity: { Error: 0 },
}));

import { CharacterStateMachine } from '../../src/core/state-machine';
import { VscodeEventSession } from '../../src/core/vscode-events';

function fire(name: string, value: unknown): void {
  for (const listener of mock.listeners.get(name) ?? []) listener(value);
}

beforeEach(() => {
  vi.useFakeTimers();
  mock.errors = 0;
});
afterEach(() => vi.useRealTimers());

describe('visible event session', () => {
  it('subscribes once, handles active edits and task exits, then releases everything', () => {
    const states: string[] = [];
    const machine = new CharacterStateMachine((state) => states.push(state));
    const session = new VscodeEventSession(machine);
    session.start();
    session.start();
    expect([...mock.listeners.values()].map((set) => set.size)).toEqual([
      1, 1, 1, 1, 1, 1, 1,
    ]);
    fire('edit', { document: mock.editor.document, contentChanges: [] });
    expect(machine.state).toBe('IDLE');
    fire('edit', { document: mock.editor.document, contentChanges: [{}] });
    expect(machine.state).toBe('WORKING');
    fire('task', { exitCode: undefined });
    expect(machine.state).toBe('WORKING');
    fire('task', { exitCode: 1 });
    expect(machine.state).toBe('ERROR');
    session.dispose();
    expect([...mock.listeners.values()].every((set) => set.size === 0)).toBe(
      true,
    );
    fire('edit', { document: mock.editor.document, contentChanges: [{}] });
    expect(machine.state).toBe('IDLE');
    session.start();
    expect(machine.state).toBe('IDLE');
    session.dispose();
    expect(states).toEqual(['WORKING', 'ERROR']);
  });

  it('uses initial diagnostics as baseline and reacts only to count increase', () => {
    mock.errors = 2;
    const machine = new CharacterStateMachine(() => {});
    const session = new VscodeEventSession(machine);
    session.start();
    fire('diagnostics', { uris: [mock.editor.document.uri] });
    vi.advanceTimersByTime(350);
    expect(machine.state).toBe('IDLE');
    mock.errors = 3;
    fire('diagnostics', { uris: [mock.editor.document.uri] });
    vi.advanceTimersByTime(350);
    expect(machine.state).toBe('ERROR');
    session.dispose();
  });
});

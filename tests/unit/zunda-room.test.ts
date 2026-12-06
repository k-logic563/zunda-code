import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import type * as vscode from 'vscode';
import { describe, expect, it, vi } from 'vitest';
vi.mock('vscode', () => {
  const event = () => ({ dispose() {} });
  return {
    window: {
      activeTextEditor: undefined,
      onDidChangeActiveTextEditor: event,
      onDidChangeTextEditorSelection: event,
      onDidChangeWindowState: event,
    },
    workspace: { onDidChangeTextDocument: event, onDidSaveTextDocument: event },
    languages: { onDidChangeDiagnostics: event, getDiagnostics: () => [] },
    tasks: { onDidEndTaskProcess: event },
    DiagnosticSeverity: { Error: 0 },
  };
});
import { createIdleAnimationCss } from '../../src/webview/animation.mts';
import { defaults } from '../../src/config/settings';
import {
  createRoomHtml,
  ZundaRoomProvider,
} from '../../src/providers/zunda-room-provider';

const root = resolve(process.cwd());
const manifest = JSON.parse(
  readFileSync(resolve(root, 'package.json'), 'utf8'),
) as {
  contributes: {
    views: { explorer: { id: string; name: string; type: string }[] };
  };
  activationEvents: string[];
};
const spriteManifest = JSON.parse(
  readFileSync(resolve(root, 'assets/sprites/zundamon/manifest.json'), 'utf8'),
) as unknown;

function fakeUri(value: string): vscode.Uri {
  return { toString: () => value } as vscode.Uri;
}

function fakeView() {
  let visible = true;
  const visibility = new Set<() => void>();
  const disposal = new Set<() => void>();
  const messages = new Set<(value: unknown) => void>();
  const posted: unknown[] = [];
  const webview = {
    html: '',
    cspSource: 'vscode-webview-resource:',
    options: {} as vscode.WebviewOptions,
    asWebviewUri: (uri: vscode.Uri) => uri,
    onDidReceiveMessage: (listener: (value: unknown) => void) => {
      messages.add(listener);
      return { dispose: () => messages.delete(listener) };
    },
    postMessage: (value: unknown) => {
      posted.push(value);
      return Promise.resolve(true);
    },
  };
  const view = {
    get visible() {
      return visible;
    },
    webview,
    onDidChangeVisibility: (listener: () => void) => {
      visibility.add(listener);
      return { dispose: () => visibility.delete(listener) };
    },
    onDidDispose: (listener: () => void) => {
      disposal.add(listener);
      return { dispose: () => disposal.delete(listener) };
    },
  } as unknown as vscode.WebviewView;
  return {
    view,
    webview,
    setVisible(value: boolean) {
      visible = value;
      for (const listener of visibility) listener();
    },
    dispose() {
      for (const listener of disposal) listener();
    },
    receive(value: unknown) {
      for (const listener of messages) listener(value);
    },
    posted,
    listenerCounts() {
      return [visibility.size, disposal.size, messages.size];
    },
  };
}

describe('Zunda Room', () => {
  it('is contributed to Explorer and uses inferred view activation', () => {
    expect(manifest.contributes.views.explorer).toContainEqual({
      id: 'zundaCode.room',
      name: 'Zunda Room',
      type: 'webview',
      when: 'config.zundaCode.character.enabled',
    });
    expect(manifest.activationEvents).toEqual([]);
  });

  it('restricts resources and scripts, and clears hidden content', () => {
    const styleRoot = fakeUri('vscode-resource:/dist/webview');
    const spriteRoot = fakeUri('vscode-resource:/assets/sprites');
    const provider = new ZundaRoomProvider(
      fakeUri('vscode-resource:/dist/webview/style.css'),
      fakeUri('vscode-resource:/dist/webview/main.js'),
      Object.fromEntries(
        ['IDLE', 'WORKING', 'HAPPY', 'ERROR', 'SLEEPING'].map((state) => [
          state,
          fakeUri(
            `vscode-resource:/assets/sprites/zundamon/${state.toLowerCase()}.png`,
          ),
        ]),
      ) as Record<
        'IDLE' | 'WORKING' | 'HAPPY' | 'ERROR' | 'SLEEPING',
        vscode.Uri
      >,
      [styleRoot, spriteRoot],
    );
    const room = fakeView();
    provider.resolveWebviewView(room.view);
    expect(room.webview.options).toEqual({
      enableScripts: true,
      enableCommandUris: false,
      localResourceRoots: [styleRoot, spriteRoot],
    });
    expect(room.webview.html).toContain('class="sprite-sheet"');
    expect(room.webview.html).not.toContain('class="shadow"');
    expect(room.listenerCounts()).toEqual([1, 1, 1]);
    room.receive({ type: 'ready' });
    expect(room.posted).toContainEqual({
      type: 'stateChanged',
      state: 'IDLE',
      sequence: 1,
    });
    expect(
      room.posted.some(
        (message) => (message as { type?: string }).type === 'timeOfDayChanged',
      ),
    ).toBe(true);
    expect(
      room.posted.some(
        (message) => (message as { type?: string }).type === 'dialogueChanged',
      ),
    ).toBe(true);
    room.receive({ type: 'characterClicked', command: 'run' });
    expect(
      room.posted.some(
        (message) => (message as { state?: string }).state === 'INTERACTING',
      ),
    ).toBe(false);
    room.receive({ type: 'characterClicked' });
    expect(
      room.posted.some(
        (message) => (message as { state?: string }).state === 'INTERACTING',
      ),
    ).toBe(true);
    const beforeDuplicateReady = room.posted.length;
    room.receive({ type: 'ready' });
    expect(room.posted).toHaveLength(beforeDuplicateReady);

    room.setVisible(false);
    expect(room.webview.html).toBe('');
    room.setVisible(true);
    expect(room.webview.html).toContain('class="sprite-sheet"');
    room.receive({ type: 'ready' });
    const greetings = room.posted.filter(
      (message) =>
        (message as { type?: string }).type === 'dialogueChanged' &&
        (message as { text?: string }).text,
    );
    expect(greetings).toHaveLength(2);
    expect(room.listenerCounts()).toEqual([1, 1, 1]);
    room.dispose();
    expect(room.listenerCounts()).toEqual([0, 0, 0]);
    provider.dispose();
  });

  it('sets a restrictive CSP without inline scripts or external URLs', () => {
    const html = createRoomHtml(
      'vscode-resource:/style.css',
      'vscode-resource:/main.js',
      Object.fromEntries(
        ['IDLE', 'WORKING', 'HAPPY', 'ERROR', 'SLEEPING'].map((state) => [
          state,
          'vscode-resource:/sprite.png',
        ]),
      ) as Record<'IDLE' | 'WORKING' | 'HAPPY' | 'ERROR' | 'SLEEPING', string>,
      'vscode-webview-resource:',
      'test-nonce',
    );
    for (const directive of [
      "default-src 'none'",
      'img-src vscode-webview-resource:',
      'style-src vscode-webview-resource:',
      "script-src 'nonce-test-nonce'",
      "connect-src 'none'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
    ])
      expect(html).toContain(directive);
    expect(html).not.toMatch(/unsafe-inline|unsafe-eval|https?:\/\/|style="/);
    const css = readFileSync(resolve(root, 'src/webview/style.css'), 'utf8');
    expect(css).toContain('image-rendering: pixelated');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toMatch(/html,\s*body\s*\{[^}]*padding:\s*0;/);
    expect(css).toMatch(/html,\s*body\s*\{[^}]*box-sizing:\s*border-box;/);
    expect(css).toMatch(/\.room\s*\{[^}]*width:\s*100%;[^}]*height:\s*100%;/);
    expect(css).toMatch(
      /\.sprite-window\s*\{[^}]*width:\s*var\(--sprite-size\);[^}]*height:\s*var\(--sprite-size\);/,
    );
    expect(css).toContain('container-type: size');
    expect(html).toContain('class="speech-area"');
    expect(css).toMatch(
      /grid-template-rows:\s*minmax\(0, 2fr\) minmax\(0, 3fr\)/,
    );
    expect(css).toMatch(/\.speech-area\s*\{[^}]*align-items:\s*flex-end/);
    expect(css).toMatch(
      /\.stage\s*\{[^}]*--sprite-size:\s*min\(var\(--sprite-cap\), 54cqh/,
    );
    expect(css).toMatch(
      /font-size:\s*clamp\(10px, min\(5\.5cqh, 7cqw\), 13px\)/,
    );
    expect(css).toMatch(/\.speech-text\s*\{[^}]*overflow-y:\s*auto/);
    expect(css).toContain('@container (max-height: 88px), (max-width: 88px)');
    expect(css).not.toContain('@media (max-height: 208px)');
    expect(css).not.toMatch(/bottom:\s*calc\(50% \+ var\(--sprite-size\)/);
    expect(css).not.toMatch(/@import|url\(|https?:\/\//);
    const webview = readFileSync(resolve(root, 'src/webview/main.ts'), 'utf8');
    expect(webview).toContain('textContent');
    expect(webview).not.toContain('innerHTML');
  });

  it('stops a visible room when disabled and restarts without duplicate view listeners', () => {
    const uri = fakeUri('vscode-resource:/asset');
    const sprites = Object.fromEntries(
      ['IDLE', 'WORKING', 'HAPPY', 'ERROR', 'SLEEPING'].map((state) => [
        state,
        uri,
      ]),
    ) as Record<
      'IDLE' | 'WORKING' | 'HAPPY' | 'ERROR' | 'SLEEPING',
      vscode.Uri
    >;
    const provider = new ZundaRoomProvider(uri, uri, sprites, [uri]);
    const room = fakeView();
    provider.resolveWebviewView(room.view);
    provider.updateSettings({ ...defaults, characterEnabled: false });
    expect(room.webview.html).toBe('');
    provider.updateSettings({
      ...defaults,
      characterEnabled: true,
      animationEnabled: false,
      interactionEnabled: false,
      spriteSize: 'large',
    });
    expect(room.webview.html).toContain('data-animation-enabled="false"');
    expect(room.webview.html).toContain('data-sprite-size="large"');
    expect(room.webview.html).toContain('disabled tabindex="-1"');
    room.receive({ type: 'ready' });
    const before = room.posted.length;
    room.receive({ type: 'characterClicked' });
    expect(room.posted).toHaveLength(before);
    expect(room.listenerCounts()).toEqual([1, 1, 1]);
    provider.dispose();
    expect(room.listenerCounts()).toEqual([0, 0, 0]);
  });

  it('uses the manifest order and timing to generate CSS animation', () => {
    const css = createIdleAnimationCss(spriteManifest);
    expect(css).toContain('animation: idle 5000ms steps(1, end) infinite');
    expect(css).toContain('44% { transform: translateX(-25%); }');
    expect(css).toContain('52% { transform: translateX(-0%); }');
    expect(css).toContain('88% { transform: translateX(-50%); }');
    expect(css).toContain('89.8% { transform: translateX(-75%); }');
    expect(css).toContain('92% { transform: translateX(-50%); }');
    expect(css).toContain('93.8% { transform: translateX(-0%); }');
    expect(() =>
      createIdleAnimationCss({
        ...(spriteManifest as Record<string, unknown>),
        frameWidth: 32,
      }),
    ).toThrow();
  });

  it('uses a transparent four-frame 64px sprite with aligned feet', () => {
    const png = readFileSync(resolve(root, 'assets/sprites/zundamon/idle.png'));
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.readUInt32BE(16)).toBe(256);
    expect(png.readUInt32BE(20)).toBe(64);
    expect(png[25]).toBe(6);
    const idatLength = png.readUInt32BE(33);
    const raw = inflateSync(png.subarray(41, 41 + idatLength));
    const stride = 256 * 4;
    let previous = Buffer.alloc(stride);
    let position = 0;
    const rows: Buffer[] = [];
    for (let y = 0; y < 64; y++) {
      const filter = raw[position++]!;
      const row = Buffer.from(raw.subarray(position, position + stride));
      position += stride;
      for (let i = 0; i < stride; i++) {
        const left = i >= 4 ? row[i - 4]! : 0;
        const above = previous[i]!;
        const upperLeft = i >= 4 ? previous[i - 4]! : 0;
        let predictor = 0;
        if (filter === 1) predictor = left;
        else if (filter === 2) predictor = above;
        else if (filter === 3) predictor = Math.floor((left + above) / 2);
        else if (filter === 4) {
          const estimate = left + above - upperLeft;
          const distances = [
            Math.abs(estimate - left),
            Math.abs(estimate - above),
            Math.abs(estimate - upperLeft),
          ];
          predictor = [left, above, upperLeft][
            distances.indexOf(Math.min(...distances))
          ]!;
        } else expect(filter).toBe(0);
        row[i] = (row[i]! + predictor) & 255;
      }
      rows.push(row);
      previous = row;
    }
    const frames: string[] = [];
    for (let frame = 0; frame < 4; frame++) {
      const alphaAt = (x: number, y: number) =>
        rows[y]![(frame * 64 + x) * 4 + 3]!;
      expect(
        Array.from({ length: 64 }, (_, x) => alphaAt(x, 0)).every(
          (a) => a === 0,
        ),
      ).toBe(true);
      expect(
        Array.from({ length: 64 }, (_, x) => alphaAt(x, 63)).some((a) => a > 0),
      ).toBe(true);
      frames.push(
        Buffer.concat(
          rows.map((row) => row.subarray(frame * 64 * 4, (frame + 1) * 64 * 4)),
        ).toString('hex'),
      );
    }
    expect(new Set(frames).size).toBe(4);
  });
});

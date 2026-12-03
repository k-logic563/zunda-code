import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import type * as vscode from 'vscode';
import { describe, expect, it } from 'vitest';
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

function fakeUri(value: string): vscode.Uri {
  return { toString: () => value } as vscode.Uri;
}

function fakeView() {
  let visible = true;
  const visibility = new Set<() => void>();
  const disposal = new Set<() => void>();
  const webview = {
    html: '',
    cspSource: 'vscode-webview-resource:',
    options: {} as vscode.WebviewOptions,
    asWebviewUri: (uri: vscode.Uri) => uri,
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
    listenerCounts() {
      return [visibility.size, disposal.size];
    },
  };
}

describe('Zunda Room', () => {
  it('is contributed to Explorer and uses inferred view activation', () => {
    expect(manifest.contributes.views.explorer).toContainEqual({
      id: 'zundaCode.room',
      name: 'Zunda Room',
      type: 'webview',
    });
    expect(manifest.activationEvents).toEqual([]);
  });

  it('restricts resources and scripts, and clears hidden content', () => {
    const styleRoot = fakeUri('vscode-resource:/dist/webview');
    const spriteRoot = fakeUri('vscode-resource:/assets/sprites');
    const provider = new ZundaRoomProvider(
      fakeUri('vscode-resource:/dist/webview/style.css'),
      fakeUri('vscode-resource:/assets/sprites/idle-placeholder.png'),
      [styleRoot, spriteRoot],
    );
    const room = fakeView();
    provider.resolveWebviewView(room.view);
    expect(room.webview.options).toEqual({
      enableScripts: false,
      enableCommandUris: false,
      localResourceRoots: [styleRoot, spriteRoot],
    });
    expect(room.webview.html).toContain('class="sprite-sheet"');
    expect(room.listenerCounts()).toEqual([1, 1]);

    room.setVisible(false);
    expect(room.webview.html).toBe('');
    room.setVisible(true);
    expect(room.webview.html).toContain('class="sprite-sheet"');
    expect(room.listenerCounts()).toEqual([1, 1]);
    room.dispose();
    expect(room.listenerCounts()).toEqual([0, 0]);
    provider.dispose();
  });

  it('sets a restrictive CSP without inline scripts or external URLs', () => {
    const html = createRoomHtml(
      'vscode-resource:/style.css',
      'vscode-resource:/sprite.png',
      'vscode-webview-resource:',
    );
    for (const directive of [
      "default-src 'none'",
      'img-src vscode-webview-resource:',
      'style-src vscode-webview-resource:',
      "script-src 'none'",
      "connect-src 'none'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
    ])
      expect(html).toContain(directive);
    expect(html).not.toMatch(
      /unsafe-inline|unsafe-eval|<script|https?:\/\/|style="/,
    );
    const css = readFileSync(resolve(root, 'src/webview/style.css'), 'utf8');
    expect(css).toContain('image-rendering: pixelated');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toMatch(/html,\s*body\s*\{[^}]*padding:\s*0;/);
    expect(css).toMatch(/html,\s*body\s*\{[^}]*box-sizing:\s*border-box;/);
    expect(css).toMatch(/\.room\s*\{[^}]*width:\s*100%;[^}]*height:\s*100%;/);
    expect(css).toMatch(
      /\.sprite-window\s*\{[^}]*width:\s*96px;[^}]*height:\s*96px;/,
    );
    expect(css).not.toMatch(/@import|url\(|https?:\/\//);
  });

  it('uses a transparent four-frame 48px sprite with aligned feet', () => {
    const png = readFileSync(
      resolve(root, 'assets/sprites/idle-placeholder.png'),
    );
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.readUInt32BE(16)).toBe(192);
    expect(png.readUInt32BE(20)).toBe(48);
    expect(png[25]).toBe(6);
    const idatLength = png.readUInt32BE(33);
    const pixels = inflateSync(png.subarray(41, 41 + idatLength));
    const stride = 192 * 4 + 1;
    const frames: Buffer[] = [];
    for (let frame = 0; frame < 4; frame++) {
      const rows = Array.from({ length: 48 }, (_, y) =>
        Array.from(
          { length: 48 },
          (_, x) => pixels[y * stride + 1 + (frame * 48 + x) * 4 + 3],
        ),
      );
      const occupiedRows = rows.flatMap((row, y) =>
        row.some((alpha) => alpha === 255) ? [y] : [],
      );
      expect(occupiedRows.at(-1)).toBe(42);
      expect(rows[47].every((alpha) => alpha === 0)).toBe(true);
      frames.push(
        Buffer.concat(
          Array.from({ length: 48 }, (_, y) =>
            pixels.subarray(
              y * stride + 1 + frame * 48 * 4,
              y * stride + 1 + (frame + 1) * 48 * 4,
            ),
          ),
        ),
      );
    }
    expect(new Set(frames.map((frame) => frame.toString('hex'))).size).toBe(4);
  });
});

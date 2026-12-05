import { context } from 'esbuild';
import console from 'node:console';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import process from 'node:process';
import { createAnimationCss } from '../src/webview/animation.mts';

const watch = process.argv.includes('--watch');
const production = process.argv.includes('--production');
const spriteManifestPath = resolve('assets/sprites/zundamon/manifest.json');
const animationPlugin = {
  name: 'sprite-animation',
  setup(build) {
    build.onLoad(
      { filter: /[\\/]src[\\/]webview[\\/]style\.css$/ },
      async (args) => {
        const [style, manifest] = await Promise.all([
          readFile(args.path, 'utf8'),
          readFile(spriteManifestPath, 'utf8'),
        ]);
        return {
          contents: `${createAnimationCss(JSON.parse(manifest))}\n${style}`,
          loader: 'css',
          watchFiles: [args.path, spriteManifestPath],
        };
      },
    );
  },
};
const builds = await Promise.all([
  context({
    entryPoints: ['src/extension.ts'],
    outfile: 'dist/extension.js',
    bundle: true,
    format: 'cjs',
    platform: 'node',
    target: 'node20',
    external: ['vscode'],
    sourcemap: !production,
    sourcesContent: false,
    minify: production,
    logLevel: 'info',
  }),
  context({
    entryPoints: ['src/webview/style.css'],
    outfile: 'dist/webview/style.css',
    bundle: true,
    minify: production,
    sourcemap: !production,
    sourcesContent: false,
    logLevel: 'info',
    plugins: [animationPlugin],
  }),
  context({
    entryPoints: ['src/webview/main.ts'],
    outfile: 'dist/webview/main.js',
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify: production,
    sourcemap: !production,
    sourcesContent: false,
    logLevel: 'info',
  }),
]);

if (watch) {
  await Promise.all(builds.map((build) => build.watch()));
  console.log('Watching extension and webview styles');
} else {
  try {
    await Promise.all(builds.map((build) => build.rebuild()));
  } finally {
    await Promise.all(builds.map((build) => build.dispose()));
  }
}

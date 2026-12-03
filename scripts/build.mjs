import { context } from 'esbuild';
import console from 'node:console';
import process from 'node:process';

const watch = process.argv.includes('--watch');
const production = process.argv.includes('--production');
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

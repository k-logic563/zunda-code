import { context } from 'esbuild';
import console from 'node:console';
import process from 'node:process';

const watch = process.argv.includes('--watch');
const production = process.argv.includes('--production');
const build = await context({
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
});

if (watch) {
  await build.watch();
  console.log('Watching extension source files');
} else {
  try {
    await build.rebuild();
  } finally {
    await build.dispose();
  }
}

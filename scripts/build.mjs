import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
await build({
  entryPoints: ['ui/main.js'],
  bundle: true,
  minify: true,
  outfile: 'dist/app.js',
  platform: 'browser',
});
for (const file of ['index.html', 'style.css']) await copyFile('ui/' + file, 'dist/' + file);

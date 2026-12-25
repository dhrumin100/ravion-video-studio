// Render the designed Instagram covers (src/Cover.tsx + src/covers.json) as 1080x1920 JPGs.
// usage: node render_covers.mjs [v01 v02 ...]   (default: every video in covers.json) -> ../renders/covers/vNN_cover.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {mkdirSync, readFileSync, rmSync} from 'node:fs';
import path from 'node:path';

const covers = JSON.parse(readFileSync('src/covers.json', 'utf8'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(covers);
const outDir = path.resolve('../renders/covers');
mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
process.on('exit', () => { try { rmSync(serveUrl, {recursive: true, force: true}); } catch {} });

for (const id of ids) {
  const composition = await selectComposition({serveUrl, id: `cover-${id}`});
  const output = path.join(outDir, `${id}_cover.jpg`);
  await renderStill({composition, serveUrl, output, imageFormat: 'jpeg', jpegQuality: 95, chromiumOptions: {gl: 'vulkan'}});
  console.log(`${id} -> ${output}`);
}
console.log('ALL DONE');
